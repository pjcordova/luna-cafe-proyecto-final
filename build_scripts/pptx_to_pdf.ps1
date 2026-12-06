param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$OutputPath
)
$ppt = New-Object -ComObject PowerPoint.Application
try {
  $pres = $ppt.Presentations.Open($InputPath, $true, $false, $false)
  $pres.SaveAs($OutputPath, 32) # 32 = ppSaveAsPDF
  $pres.Close()
} finally {
  $ppt.Quit()
}
Write-Output "OK: $OutputPath"
