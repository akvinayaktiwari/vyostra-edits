# Vyostra Edits MCP installer for Windows 10 or 11.
#
#   irm https://edits.vyostra.com/install-mcp.ps1 | iex
#
# Adds the Vyostra Edits MCP to Claude Code, Claude Desktop and Codex (whichever you have). It gives Claude
# every Vyostra Edits skill and style plus editing tools. For any active plan: Monthly, Yearly or Lifetime.
# Without a token, the installer opens your browser so you can approve it with your Vyostra account.
# A personal token from https://edits.vyostra.com/download skips that step:
#
#   $t='vye_...'; irm https://edits.vyostra.com/install-mcp.ps1 | iex

& {
	$ErrorActionPreference = 'Stop'
	$ProgressPreference = 'SilentlyContinue'
	[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

	$Site = if ($env:VYOSTRA_EDITS_SITE) { $env:VYOSTRA_EDITS_SITE } else { 'https://edits.vyostra.com' }
	$Api = "$Site/api"
	$Token = if ($t) { $t } elseif ($env:VYOSTRA_EDITS_TOKEN) { $env:VYOSTRA_EDITS_TOKEN } else { '' }
	$HomeDir = Join-Path $env:LOCALAPPDATA 'Vyostra Edits'
	$Server = Join-Path $HomeDir 'mcp\server.cjs'
	$Name = 'vyostra-edits'
	$DesktopConfig = Join-Path $env:APPDATA 'Claude\claude_desktop_config.json'

	function Fail([string]$Message) { throw [System.Exception]::new($Message) }

	function Get-StatusCode($ErrorRecord) {
		$response = $ErrorRecord.Exception.Response
		if ($response) { return [int]$response.StatusCode }
		return 0
	}

	function Find-Node {
		$node = Get-Command node -ErrorAction SilentlyContinue
		if (-not $node) { Fail 'The Vyostra Edits MCP needs Node.js 18 or newer. Install it (winget install OpenJS.NodeJS.LTS), open a new PowerShell window, then run this again.' }
		& $node.Source -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)'
		if ($LASTEXITCODE -ne 0) { Fail 'Your Node.js is too old. Install Node.js 18 or newer (winget install OpenJS.NodeJS.LTS), then run this again.' }
		return $node.Source
	}

	function Find-Release {
		try { return (Invoke-RestMethod -UseBasicParsing -Uri "$Api/mcp/latest").data.version }
		catch { Fail "The Vyostra Edits MCP isn't released yet. Check $Site/download" }
	}

	function Wait-ForApproval([string]$Code) {
		for ($i = 0; $i -lt 200; $i++) {
			Start-Sleep -Seconds 3
			try {
				$poll = Invoke-WebRequest -UseBasicParsing -Uri "$Api/download/device/poll?code=$Code"
				if ($poll.StatusCode -eq 200) { return ($poll.Content | ConvertFrom-Json).data.token }
			} catch {
				$status = Get-StatusCode $_
				if ($status -eq 403) { Fail 'The install was declined in the browser. Run the installer again if that was a mistake.' }
				if ($status -eq 410) { Fail 'The approval link expired. Run the installer again.' }
			}
		}
		Fail "No approval yet. Run the installer again when you're ready."
	}

	function Approve-InBrowser {
		try { $start = (Invoke-RestMethod -UseBasicParsing -Method Post -Uri "$Api/download/device/start").data }
		catch { Fail "Could not reach $($Site -replace '^https://', ''). Check your connection and try again." }
		if (-not $start.code -or -not $start.approveUrl) { Fail "Could not start the install. Try again, or get a token at $Site/download" }
		Write-Host 'Approve this install in your browser, signed in with the account you bought Vyostra Edits with.'
		Write-Host "  Code: $($start.userCode)"
		Write-Host "  $($start.approveUrl)"
		try { Start-Process $start.approveUrl } catch { }
		Write-Host 'Waiting for approval (up to 10 minutes)...'
		$approved = Wait-ForApproval $start.code
		Write-Host 'Approved.'
		return $approved
	}

	function Get-Server([string]$Version, [string]$AccessToken) {
		New-Item -ItemType Directory -Path (Split-Path $Server) -Force | Out-Null
		Write-Host "Downloading the Vyostra Edits MCP $Version..."
		try { Invoke-WebRequest -UseBasicParsing -Uri "$Api/mcp/server?t=$AccessToken" -OutFile "$Server.new" }
		catch { Fail "This account has no active Vyostra Edits plan (or the token was revoked). See $Site/download" }
		Move-Item -Force "$Server.new" $Server
		Unblock-File $Server -ErrorAction SilentlyContinue
		$file = Join-Path $HomeDir 'token'
		Set-Content -Path $file -Value $AccessToken -Encoding ASCII -NoNewline
		& icacls $file /inheritance:r /grant:r "$($env:USERNAME):(R,W)" *> $null
	}

	function Connect-Desktop([string]$Node) {
		if (-not (Test-Path (Split-Path $DesktopConfig))) { return $false }
		if (Test-Path $DesktopConfig) { Copy-Item $DesktopConfig "$DesktopConfig.bak" -Force }
		$merge = 'const fs=require("fs");const [f,n,node,s]=process.argv.slice(1);const c=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,"utf8")||"{}"):{};c.mcpServers=c.mcpServers||{};c.mcpServers[n]={command:node,args:[s]};fs.writeFileSync(f,JSON.stringify(c,null,2))'
		& $Node -e $merge $DesktopConfig $Name $Node $Server
		if ($LASTEXITCODE -eq 0) { Write-Host '  Claude Desktop: connected (restart Claude Desktop to load it).' }
		else { Write-Host '  Claude Desktop: could not update its settings (left unchanged).' }
		return $true
	}

	function Connect-Clients([string]$Node) {
		$any = $false
		if (Get-Command claude -ErrorAction SilentlyContinue) {
			& claude mcp remove $Name -s user *> $null
			& claude mcp add $Name -s user -- $Node $Server *> $null
			if ($LASTEXITCODE -eq 0) { Write-Host '  Claude Code: connected.'; $any = $true }
		}
		if (Get-Command codex -ErrorAction SilentlyContinue) {
			& codex mcp remove $Name *> $null
			& codex mcp add $Name -- $Node $Server *> $null
			if ($LASTEXITCODE -eq 0) { Write-Host '  Codex: connected.'; $any = $true }
		}
		if (Connect-Desktop $Node) { $any = $true }
		if (-not $any) { Write-Host '  No Claude Code, Claude Desktop or Codex found. Install one, then run this installer again.' }
	}

	try {
		$node = Find-Node
		$version = Find-Release
		if (-not $Token) { $Token = Approve-InBrowser }
		Get-Server $version $Token
		Write-Host 'Connecting Vyostra Edits...'
		Connect-Clients $node
		if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Write-Host '  Editing also needs ffmpeg: winget install ffmpeg' }
		Write-Host ''
		Write-Host "Done. The Vyostra Edits MCP $version is installed."
		Write-Host 'Next: start a new chat and ask, for example:'
		Write-Host '  "Use Vyostra Edits: cut the pauses in my clip and add word-by-word captions"'
	} catch {
		Write-Host $_.Exception.Message -ForegroundColor Red
	}
}
