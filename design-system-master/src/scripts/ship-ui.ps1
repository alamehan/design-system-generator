$ErrorActionPreference = 'Stop'
try {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
} catch { exit 1 }

$root      = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$releaseJs = Join-Path $PSScriptRoot 'release.js'
$zipPath   = Join-Path $root 'release\design-system-dev.zip'

# --- Notion-like palette ---
$cText  = [System.Drawing.Color]::FromArgb(25,25,25)
$cMuted = [System.Drawing.Color]::FromArgb(120,119,116)
$cBlue  = [System.Drawing.Color]::FromArgb(46,125,255)
$cBlueH = [System.Drawing.Color]::FromArgb(31,109,240)
$cSurf  = [System.Drawing.Color]::FromArgb(247,247,245)
$cGreen = [System.Drawing.Color]::FromArgb(68,131,97)
$cRed   = [System.Drawing.Color]::FromArgb(212,76,71)

function Set-Rounded($ctrl,$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $w = $ctrl.Width; $h = $ctrl.Height
  $path.AddArc(0,0,$d,$d,180,90)
  $path.AddArc($w-$d,0,$d,$d,270,90)
  $path.AddArc($w-$d,$h-$d,$d,$d,0,90)
  $path.AddArc(0,$h-$d,$d,$d,90,90)
  $path.CloseAllFigures()
  $ctrl.Region = New-Object System.Drawing.Region($path)
}

$form = New-Object System.Windows.Forms.Form
$form.Text = 'E-Systems Design System'
$form.ClientSize = New-Object System.Drawing.Size(440,308)
$form.StartPosition = 'CenterScreen'
$form.BackColor = [System.Drawing.Color]::White
$form.Font = New-Object System.Drawing.Font('Segoe UI',9.75)
$form.FormBorderStyle = 'FixedSingle'
$form.MaximizeBox = $false

$title = New-Object System.Windows.Forms.Label
$title.Text = 'Ship to developers'
$title.Font = New-Object System.Drawing.Font('Segoe UI',16,[System.Drawing.FontStyle]::Bold)
$title.ForeColor = $cText
$title.AutoSize = $true
$title.Location = New-Object System.Drawing.Point(30,26)
$form.Controls.Add($title)

$desc = New-Object System.Windows.Forms.Label
$desc.Text = 'Rebuild, validate, and package the developer zip.'
$desc.ForeColor = $cMuted
$desc.AutoSize = $true
$desc.Location = New-Object System.Drawing.Point(32,62)
$form.Controls.Add($desc)

$btn = New-Object System.Windows.Forms.Button
$btn.UseMnemonic = $false
$btn.Text = 'Build & Package'
$btn.Font = New-Object System.Drawing.Font('Segoe UI',11,[System.Drawing.FontStyle]::Bold)
$btn.Size = New-Object System.Drawing.Size(380,46)
$btn.Location = New-Object System.Drawing.Point(30,98)
$btn.FlatStyle = 'Flat'
$btn.BackColor = $cBlue
$btn.ForeColor = [System.Drawing.Color]::White
$btn.FlatAppearance.BorderSize = 0
$btn.Cursor = [System.Windows.Forms.Cursors]::Hand
$form.Controls.Add($btn)
Set-Rounded $btn 8
$btn.Add_MouseEnter({ $btn.BackColor = $cBlueH })
$btn.Add_MouseLeave({ $btn.BackColor = $cBlue })

$log = New-Object System.Windows.Forms.TextBox
$log.Multiline = $true
$log.ScrollBars = 'Vertical'
$log.ReadOnly = $true
$log.BorderStyle = 'None'
$log.BackColor = $cSurf
$log.ForeColor = $cMuted
$log.Font = New-Object System.Drawing.Font('Consolas',8.5)
$log.Location = New-Object System.Drawing.Point(30,160)
$log.Size = New-Object System.Drawing.Size(380,96)
$form.Controls.Add($log)
Set-Rounded $log 6

$status = New-Object System.Windows.Forms.Label
$status.Text = ''
$status.ForeColor = $cMuted
$status.AutoSize = $true
$status.Location = New-Object System.Drawing.Point(32,270)
$form.Controls.Add($status)

$openLink = New-Object System.Windows.Forms.LinkLabel
$openLink.Text = 'Open folder'
$openLink.LinkColor = $cBlue
$openLink.ActiveLinkColor = $cBlueH
$openLink.AutoSize = $true
$openLink.Visible = $false
$openLink.Location = New-Object System.Drawing.Point(330,270)
$form.Controls.Add($openLink)
$openLink.Left = $form.ClientSize.Width - $openLink.Width - 30

$btn.Add_Click({
  $btn.Enabled = $false
  $openLink.Visible = $false
  $status.ForeColor = $cMuted
  $status.Text = 'Working...'
  $log.Text = ''
  $form.Refresh()
  $out = ''
  try { $out = (& node $releaseJs 2>&1 | Out-String) } catch { $out = $_.Exception.Message }
  $log.Text = $out.Trim()
  if ([System.IO.File]::Exists($zipPath)) {
    $status.ForeColor = $cGreen
    $status.Text = 'Done. release/design-system-dev.zip is ready to send.'
    $openLink.Visible = $true
    $openLink.Left = $form.ClientSize.Width - $openLink.Width - 30
  } else {
    $status.ForeColor = $cRed
    $status.Text = 'Could not create the zip. Is Node.js installed? nodejs.org'
  }
  $btn.Enabled = $true
})

$openLink.Add_LinkClicked({ if ([System.IO.File]::Exists($zipPath)) { Start-Process explorer.exe ('/select,"' + $zipPath + '"') } })

[void]$form.ShowDialog()
