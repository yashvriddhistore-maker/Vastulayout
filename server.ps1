$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:8080/")
$listener.Start()
Write-Host "Listening on http://127.0.0.1:8080/"

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $response = $context.Response
        
        $filePath = "h:\Antigravity\plot-layout\index.html"
        
        # Check if asked for CSS
        if ($context.Request.Url.AbsolutePath -match "\.css$") {
            $filePath = "h:\Antigravity\plot-layout\index.css"
            $response.ContentType = "text/css"
        } else {
            $response.ContentType = "text/html"
        }

        if ([System.IO.File]::Exists($filePath)) {
            $content = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $content.Length
            $response.OutputStream.Write($content, 0, $content.Length)
        } else {
            $response.StatusCode = 404
        }
        $response.Close()
    }
} finally {
    $listener.Stop()
}
