[CmdletBinding()]
param(
	[switch]$Dev,
	[switch]$Build
)

$ErrorActionPreference = 'Stop'

if ($env:OS -ne 'Windows_NT') {
	throw 'scripts/setup-windows.ps1 runs on Windows.'
}

$gnuMarker = 'windows-gnu'
$cargoBin = Join-Path $env:USERPROFILE '.cargo\bin'
$system32 = Join-Path $env:SystemRoot 'System32'

function Test-Administrator {
	$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
	$principal = [Security.Principal.WindowsPrincipal]::new($identity)
	return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Get-RustHost([string]$rustcPath) {
	if (-not (Test-Path $rustcPath)) { return $null }
	$output = & $rustcPath -vV 2>$null
	$line = $output | Where-Object { $_ -like 'host:*' } | Select-Object -First 1
	if (-not $line) { return $null }
	return ($line -replace '^host:\s*', '').Trim()
}

function Get-PathParts([string]$pathValue) {
	return @($pathValue -split ';' | Where-Object { $_ })
}

function Test-GnuRustDir([string]$directory) {
	$rustc = Join-Path $directory 'rustc.exe'
	$hostName = Get-RustHost $rustc
	return $hostName -like "*$gnuMarker"
}

function Repair-SessionPath {
	$parts = Get-PathParts $env:Path
	$kept = foreach ($part in $parts) {
		if ($part -eq $cargoBin) { continue }
		if (Test-GnuRustDir $part) { continue }
		$part
	}
	$prefix = @($system32, (Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0'), $cargoBin)
	$env:Path = (@($prefix + $kept) | Select-Object -Unique) -join ';'
}

function Save-CleanPath([string]$scope) {
	$current = [Environment]::GetEnvironmentVariable('Path', $scope)
	if (-not $current) { return }
	$kept = foreach ($part in (Get-PathParts $current)) {
		if (Test-GnuRustDir $part) { continue }
		if ($scope -eq 'User' -and $part -eq $cargoBin) { continue }
		$part
	}
	if ($scope -eq 'User') {
		$kept = @($cargoBin) + @($kept)
	}
	[Environment]::SetEnvironmentVariable('Path', (($kept | Select-Object -Unique) -join ';'), $scope)
}

function Find-VsWhere {
	$candidates = @(
		(Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'),
		(Join-Path $env:ProgramFiles 'Microsoft Visual Studio\Installer\vswhere.exe')
	)
	return $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
}

function Find-MsvcLinker {
	$onPath = Get-Command link.exe -ErrorAction SilentlyContinue
	if ($onPath) { return $onPath.Source }

	$vswhere = Find-VsWhere
	if (-not $vswhere) { return $null }

	$install = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
	if (-not $install) { return $null }

	$link = Get-ChildItem -Path (Join-Path $install 'VC\Tools\MSVC') -Filter link.exe -Recurse -ErrorAction SilentlyContinue |
		Where-Object { $_.FullName -like '*\bin\Hostx64\x64\link.exe' } |
		Sort-Object FullName -Descending |
		Select-Object -First 1
	if ($link) { return $link.FullName }
	return $null
}

function Add-LinkerToSessionPath {
	$linker = Find-MsvcLinker
	if (-not $linker) { return $false }
	$directory = Split-Path $linker -Parent
	if ((Get-PathParts $env:Path) -notcontains $directory) {
		$env:Path = "$directory;$env:Path"
	}
	return $true
}

function Assert-Winget {
	if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
		throw 'winget is required to install the Windows build tools. Install App Installer from the Microsoft Store, then run this command again.'
	}
}

function Install-WingetPackage([string]$id, [string]$override) {
	Assert-Winget
	$wingetArgs = @('install', '--id', $id, '-e', '--accept-package-agreements', '--accept-source-agreements')
	if ($override) {
		$wingetArgs += @('--override', $override)
	}
	Write-Host "Installing $id"
	& winget @wingetArgs
	# winget uses a non-zero code when the package is already installed.
	if ($LASTEXITCODE -ne 0) {
		Write-Host "winget exited $LASTEXITCODE for $id. Continuing if the tool is already present."
	}
}

function Ensure-Node {
	if (Get-Command npm -ErrorAction SilentlyContinue) { return }
	Install-WingetPackage 'OpenJS.NodeJS.LTS'
	$nodeDir = Join-Path $env:ProgramFiles 'nodejs'
	if (Test-Path $nodeDir) { $env:Path = "$nodeDir;$env:Path" }
	if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
		throw 'Node.js installed, but npm is still not available. Open a new PowerShell window and run npm run dev:windows again.'
	}
}

function Ensure-Rust {
	if (-not (Get-Command rustup -ErrorAction SilentlyContinue)) {
		Install-WingetPackage 'Rustlang.Rustup'
		if (Test-Path $cargoBin) { $env:Path = "$cargoBin;$env:Path" }
	}
	if (-not (Get-Command rustup -ErrorAction SilentlyContinue)) {
		throw 'Rustup is not available. Open a new PowerShell window and run npm run dev:windows again.'
	}
	try {
		& rustup toolchain install stable-x86_64-pc-windows-msvc
		& rustup default stable-x86_64-pc-windows-msvc
	} catch {
		Write-Host "Rustup could not update the toolchain: $($_.Exception.Message)"
	}
	$hostName = Get-RustHost (Join-Path $cargoBin 'rustc.exe')
	if ($hostName -notlike '*windows-msvc') {
		throw "The Rust compiler is still $hostName. This project needs the MSVC toolchain."
	}
}

function Ensure-Linker {
	if (Add-LinkerToSessionPath) { return }

	if (-not (Test-Administrator)) {
		Write-Host 'Visual C++ build tools are missing. Restarting setup as Administrator.'
		$arguments = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $PSCommandPath)
		if ($Dev) { $arguments += '-Dev' }
		if ($Build) { $arguments += '-Build' }
		$process = Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList $arguments -Wait -PassThru
		exit $process.ExitCode
	}

	Install-WingetPackage 'Microsoft.VisualStudio.2022.BuildTools' '--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended'
	if (-not (Add-LinkerToSessionPath)) {
		throw 'Visual C++ build tools installed, but link.exe was not found. Reboot, then run npm run dev:windows again.'
	}
}

Repair-SessionPath
Ensure-Node
Ensure-Rust
Ensure-Linker

if (Test-Administrator) {
	Save-CleanPath 'User'
	Save-CleanPath 'Machine'
}

Push-Location (Split-Path $PSCommandPath -Parent | Split-Path -Parent)
try {
	npm install
	if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }
	if ($Dev) {
		npm run tauri dev
		exit $LASTEXITCODE
	}
	if ($Build) {
		npm run tauri build
		exit $LASTEXITCODE
	}
	Write-Host 'Windows desktop setup is ready. Start the app with npm run dev:windows.'
}
finally {
	Pop-Location
}
