// CloudFront Function (cloudfront-js-2.0) for the default behavior of edits.vyostra.com.
// Associate it with BOTH viewer-request and viewer-response. /api/* has its own behavior and never runs this.
//
// The route lists below are filled in at build time by frontend/scripts/prerender.mjs from the page
// registry (frontend/src/content/page-registry.ts); the result is dist-edge/site-router.js. Edit this
// template, never the generated file.
//
// Viewer request:
//   - files with an extension are served as-is (robots.txt, sitemap.xml, images, install scripts, videos);
//   - "/" and "/docs/" map to their prerendered index.html (S3 with OAC does not serve directory indexes);
//   - "/docs" answers 301 -> "/docs/", so each page has one URL;
//   - client-only routes (/account, /approve, /download) get the empty app-shell.html;
//   - anything else gets 404.html.
// Viewer response:
//   - 404.html is uploaded with metadata status=404, and the response is turned into a real 404 here.
//     (Turning 200 into 404 works in a viewer-response function; CloudFront never runs one on an origin
//     error, which is why the opposite direction would not.)

var PRERENDERED_PREFIXES = __PRERENDERED_PREFIXES__;
var CLIENT_ONLY_ROUTES = __CLIENT_ONLY_ROUTES__;

function serializeQuerystring(querystring) {
    var keys = Object.keys(querystring);
    var parts = [];
    for (var i = 0; i < keys.length; i++) {
        var value = querystring[keys[i]];
        if (value.multiValue) {
            for (var j = 0; j < value.multiValue.length; j++) {
                parts.push(encodeURIComponent(keys[i]) + '=' + encodeURIComponent(value.multiValue[j].value));
            }
        } else if (value.value !== undefined) {
            parts.push(encodeURIComponent(keys[i]) + '=' + encodeURIComponent(value.value));
        }
    }
    return parts.length ? '?' + parts.join('&') : '';
}

function isPrerendered(path) {
    return PRERENDERED_PREFIXES.indexOf(path) !== -1;
}

function onRequest(request) {
    var uri = request.uri;
    if (uri === '/') {
        request.uri = '/index.html';
        return request;
    }
    var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
    if (lastSegment.indexOf('.') !== -1) {
        return request;
    }
    if (uri.charAt(uri.length - 1) === '/') {
        request.uri = isPrerendered(uri.slice(0, -1)) ? uri + 'index.html' : '/404.html';
        return request;
    }
    if (isPrerendered(uri)) {
        return { statusCode: 301, statusDescription: 'Moved Permanently', headers: { location: { value: uri + '/' + serializeQuerystring(request.querystring) } } };
    }
    request.uri = CLIENT_ONLY_ROUTES.indexOf(uri) !== -1 ? '/app-shell.html' : '/404.html';
    return request;
}

function onResponse(response) {
    var status = response.headers['x-amz-meta-status'];
    if (status && status.value === '404') {
        response.statusCode = 404;
        response.statusDescription = 'Not Found';
        delete response.headers['x-amz-meta-status'];
    }
    return response;
}

function handler(event) {
    if (event.context.eventType === 'viewer-response') {
        return onResponse(event.response);
    }
    return onRequest(event.request);
}
