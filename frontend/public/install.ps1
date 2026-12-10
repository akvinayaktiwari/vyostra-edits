# Vyostra Edits installer for Windows 10 or 11.
#
#   irm https://edits.vyostra.com/install.ps1 | iex
#
# Installs the Vyostra Edits engine (video editing skills for Claude Code) into your user folder and links
# its skills into %USERPROFILE%\.claude\skills. No admin rights needed.
#
# For Vyostra Edits Lifetime owners. Without a token, the installer opens your browser so you can approve
# this install with your Vyostra account. A personal token from https://edits.vyostra.com/download skips it:
#
#   $t='vye_...'; irm https://edits.vyostra.com/install.ps1 | iex

& {
	$ErrorActionPreference = 'Stop'
	$ProgressPreference = 'SilentlyContinue' # Invoke-WebRequest is many times faster without the progress bar
	[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

	$Site = if ($env:VYOSTRA_EDITS_SITE) { $env:VYOSTRA_EDITS_SITE } else { 'https://edits.vyostra.com' }
	$Api = "$Site/api"
	$Token = if ($t) { $t } elseif ($env:VYOSTRA_EDITS_TOKEN) { $env:VYOSTRA_EDITS_TOKEN } else { '' }
	$HomeDir = Join-Path $env:LOCALAPPDATA 'Vyostra Edits'
	$Engine = Join-Path $HomeDir 'engine'
	$SkillsDir = Join-Path $env:USERPROFILE '.claude\skills'

	# Stops the installer without closing the PowerShell window (this script runs through iex).
	function Fail([string]$Message) { throw [System.Exception]::new($Message) }

	function Get-StatusCode($ErrorRecord) {
		$response = $ErrorRecord.Exception.Response
		if ($response) { return [int]$response.StatusCode }
		return 0
	}

	function Find-Release {
		try { $release = (Invoke-RestMethod -UseBasicParsing -Uri "$Api/download/latest?edition=mcp").data }
		catch { Fail "There's no release of Vyostra Edits yet. Check $Site/download" }
		$file = $release.files | Where-Object { $_.name -match '\.zip$' } | Select-Object -First 1
		if (-not $file) { Fail "There's no release of Vyostra Edits yet. Check $Site/download" }
		return @{ Version = $release.version; Url = $file.url }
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
				# Anything else (a network blip) is retried.
			}
		}
		Fail "No approval yet. Run the installer again when you're ready."
	}

	function Approve-InBrowser {
		try { $start = (Invoke-RestMethod -UseBasicParsing -Method Post -Uri "$Api/download/device/start").data }
		catch { Fail "Could not reach $($Site -replace '^https://', ''). Check your connection and try again." }
		if (-not $start.code -or -not $start.approveUrl) { Fail "Could not start the install. Try again, or get a token at $Site/download" }
		Write-Host 'Approve this install in your browser, signed in with the Google account you bought Vyostra Edits with.'
		Write-Host "  Code: $($start.userCode)"
		Write-Host "  $($start.approveUrl)"
		try { Start-Process $start.approveUrl } catch { }
		Write-Host 'Waiting for approval (up to 10 minutes)...'
		$approved = Wait-ForApproval $start.code
		Write-Host 'Approved.'
		return $approved
	}

	function Install-Release($Release, [string]$AccessToken) {
		$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("vyostra-edits-" + [guid]::NewGuid())
		New-Item -ItemType Directory -Path $tmp | Out-Null
		try {
			Write-Host "Downloading Vyostra Edits $($Release.Version)..."
			try { Invoke-WebRequest -UseBasicParsing -Uri "$($Release.Url)?t=$AccessToken" -OutFile "$tmp\engine.zip" }
			catch { Fail "This install isn't approved for an account that owns Vyostra Edits (or the token was revoked). Get Vyostra Edits or a new token at $Site/download" }
			Write-Host 'Installing...'
			Expand-Archive -Path "$tmp\engine.zip" -DestinationPath "$tmp\unpacked" -Force
			$skills = Get-ChildItem -Path "$tmp\unpacked" -Directory -Recurse -Depth 1 -Filter 'skills' | Select-Object -First 1
			if (-not $skills) { Fail 'Could not find the engine inside the download. Email support@vyostra.com.' }
			Remove-StaleLinks
			if (Test-Path $Engine) { Remove-Item -Recurse -Force $Engine }
			New-Item -ItemType Directory -Path $HomeDir -Force | Out-Null
			Move-Item -Path $skills.Parent.FullName -Destination $Engine
			Get-ChildItem -Path $Engine -Recurse -File | Unblock-File -ErrorAction SilentlyContinue
		} finally {
			Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
		}
	}

	# Junctions from an earlier install point into the engine folder; remove them before it is replaced.
	function Remove-StaleLinks {
		if (-not (Test-Path $SkillsDir)) { return }
		Get-ChildItem -Path $SkillsDir -Directory | Where-Object { $_.LinkType -eq 'Junction' -and "$($_.Target)" -like "$Engine*" } |
			ForEach-Object { [System.IO.Directory]::Delete($_.FullName) }
	}

	# Each skill stays inside the engine (its ..\..\packs paths must resolve). Junctions need no admin rights.
	function Link-Skills {
		New-Item -ItemType Directory -Path $SkillsDir -Force | Out-Null
		$linked = 0; $kept = @()
		foreach ($dir in Get-ChildItem -Path (Join-Path $Engine 'skills') -Directory) {
			if (-not (Test-Path (Join-Path $dir.FullName 'SKILL.md'))) { continue }
			$target = Join-Path $SkillsDir $dir.Name
			$existing = Get-Item $target -ErrorAction SilentlyContinue
			if ($existing -and $existing.LinkType -ne 'Junction') { $kept += $dir.Name; continue }
			if ($existing) { [System.IO.Directory]::Delete($target) }
			New-Item -ItemType Junction -Path $target -Target $dir.FullName | Out-Null
			$linked++
		}
		Write-Host "  Claude Code: $linked skills ready in $SkillsDir"
		if ($kept.Count) { Write-Host "  Left your own folders with the same name untouched: $($kept -join ', ')" }
	}

	# The engine reads this token to check the licence, so it needs no extra sign-in.
	function Save-Token([string]$AccessToken) {
		$file = Join-Path $HomeDir 'token'
		Set-Content -Path $file -Value $AccessToken -Encoding ASCII -NoNewline
		& icacls $file /inheritance:r /grant:r "$($env:USERNAME):(R,W)" *> $null
	}

	function Show-Tools {
		$missing = @('ffmpeg', 'ffprobe', 'node', 'python') | Where-Object { -not (Get-Command $_ -ErrorAction SilentlyContinue) }
		if (-not $missing) { Write-Host '  Tools: ffmpeg, node and python are ready.'; return }
		Write-Host "  Rendering also needs: $($missing -join ', '). Install with: winget install ffmpeg OpenJS.NodeJS.LTS Python.Python.3.12"
	}

	try {
		$release = Find-Release
		if (-not $Token) { $Token = Approve-InBrowser }
		Install-Release $release $Token
		Save-Token $Token
		Write-Host 'Connecting Vyostra Edits to Claude Code...'
		Link-Skills
		Show-Tools
		Write-Host ''
		Write-Host "Done. Vyostra Edits $($release.Version) is installed in: $Engine"
		Write-Host 'Next: start a new chat in Claude Code and ask, for example:'
		Write-Host '  "List the editing styles from the video style library and help me pick one for my clip"'
	} catch {
		Write-Host $_.Exception.Message -ForegroundColor Red
	}
}
