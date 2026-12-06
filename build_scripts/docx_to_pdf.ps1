param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$OutputPath
)
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
  $doc = $word.Documents.Open($InputPath, $false, $true)
  $doc.Fields.Update()
  $doc.Repaginate()
  $doc.SaveAs([ref]$OutputPath, [ref]17)
  $doc.Close()
} finally {
  $word.Quit()
}
Write-Output "OK: $OutputPath"
