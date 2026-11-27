#Requires -Version 5.1
$ErrorActionPreference = 'SilentlyContinue'
$ConfirmPreference = 'None'
$ProgressPreference = 'SilentlyContinue'
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    INICIANDO RESTAURANT APP (React Native)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# ---------- PASO 0: Generar env.js desde .env ----------
Write-Host "`n[0/8] Generando env.js desde .env..." -ForegroundColor Green
node scripts/build-env.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "  No se pudo generar env.js. Revisa que exista el archivo .env." -ForegroundColor Red
    exit 1
}
Write-Host "  env.js actualizado." -ForegroundColor Green

# ---------- Funciones de utilidad ----------

function Test-PortInUse {
    param([int]$Port)
    $connections = netstat -ano 2>$null | Select-String ":$Port\s"
    return ($connections.Count -gt 0)
}

function Stop-ProcessOnPort {
    param([int]$Port)
    $maxAttempts = 3
    for ($attempt = 1; $attempt -le $maxAttempts; $attempt++) {
        $listeners = netstat -ano 2>$null | Select-String ":$Port\s+.*LISTENING"
        if (-not $listeners) {
            return $true
        }
        foreach ($line in $listeners) {
            $parts = ($line -split '\s+') | Where-Object { $_ -ne "" }
            $procId = $parts[-1]
            if ($procId -match '^\d+$') {
                try {
                    $proc = Get-Process -Id $procId -ErrorAction Stop
                    Write-Host "  Cerrando proceso PID $procId ($($proc.ProcessName)) en puerto $Port..." -ForegroundColor Yellow
                    Stop-Process -Id $procId -Force -ErrorAction Stop
                } catch {
                    Write-Host "  No se pudo cerrar PID $procId : $_" -ForegroundColor Red
                }
            }
        }
        Start-Sleep -Seconds 2
    }
    return $false
}

function Wait-ForMetro {
    param([int]$TimeoutSeconds = 45)
    $timer = [Diagnostics.Stopwatch]::StartNew()
    Write-Host "Esperando que Metro responda" -ForegroundColor Cyan -NoNewline
    while ($timer.Elapsed.TotalSeconds -lt $TimeoutSeconds) {
        try {
            $null = Invoke-WebRequest -Uri "http://localhost:8081" -Method GET -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
            Write-Host " OK!" -ForegroundColor Green
            return $true
        } catch {
            Start-Sleep -Milliseconds 800
            Write-Host "." -ForegroundColor Cyan -NoNewline
        }
    }
    Write-Host ""
    return $false
}

function Wait-ForDevice {
    param([int]$TimeoutSeconds = 120)
    $timer = [Diagnostics.Stopwatch]::StartNew()
    Write-Host "Esperando emulador/dispositivo" -ForegroundColor Cyan -NoNewline
    while ($timer.Elapsed.TotalSeconds -lt $TimeoutSeconds) {
        $device = adb devices 2>$null | Select-String "device$"
        if ($device -and -not ($device -match "offline")) {
            Write-Host " OK!" -ForegroundColor Green
            return $true
        }
        Start-Sleep -Seconds 1
        Write-Host "." -ForegroundColor Cyan -NoNewline
    }
    Write-Host ""
    return $false
}

function Start-EmulatorIfNeeded {
    param([int]$TimeoutSeconds = 180)

    Write-Host "`n[2/8] Verificando dispositivo Android..." -ForegroundColor Green

    $device = adb devices 2>$null | Select-String "device$"
    if ($device -and -not ($device -match "offline")) {
        Write-Host "  Dispositivo/emulador ya conectado." -ForegroundColor Green
        return $true
    }

    Write-Host "  No se detecto dispositivo. Buscando emuladores..." -ForegroundColor Yellow

    $avds = emulator -list-avds 2>$null
    if (-not $avds) {
        Write-Host "  No hay emuladores (AVDs) configurados." -ForegroundColor Red
        Write-Host "  Crea uno desde Android Studio: Tools > Device Manager > Create Device" -ForegroundColor Yellow
        return $false
    }

    $avdName = ($avds | Select-Object -First 1).Trim()
    Write-Host "  Iniciando emulador: $avdName ..." -ForegroundColor Yellow

    Start-Process -FilePath "emulator" -ArgumentList "-avd", $avdName, "-no-snapshot-load", "-dns-server", "8.8.8.8" -WindowStyle Normal

    Write-Host "  Esperando que el emulador bootee" -ForegroundColor Cyan -NoNewline
    $timer = [Diagnostics.Stopwatch]::StartNew()
    while ($timer.Elapsed.TotalSeconds -lt $TimeoutSeconds) {
        Start-Sleep -Seconds 2
        $device = adb devices 2>$null | Select-String "device$"
        if ($device -and -not ($device -match "offline")) {
            Write-Host " OK!" -ForegroundColor Green
            Write-Host "  Esperando sistema Android..." -ForegroundColor Cyan -NoNewline
            $bootTimer = [Diagnostics.Stopwatch]::StartNew()
            while ($bootTimer.Elapsed.TotalSeconds -lt 60) {
                Start-Sleep -Seconds 2
                $booted = adb shell getprop sys.boot_completed 2>$null | Select-String "^1$"
                if ($booted) {
                    Write-Host " Listo!" -ForegroundColor Green
                    return $true
                }
                Write-Host "." -ForegroundColor Cyan -NoNewline
            }
            Write-Host ""
            Write-Host "  El sistema Android no termino de cargar del todo, pero continuamos." -ForegroundColor Yellow
        }
        Write-Host "." -ForegroundColor Cyan -NoNewline
    }

    Write-Host ""
    Write-Host "  El emulador no inicio a tiempo." -ForegroundColor Red
    return $false
}

# ---------- PASO 1: Cerrar Metro anterior ----------
Write-Host "`n[1/8] Verificando puerto 8081..." -ForegroundColor Green
if (Test-PortInUse -Port 8081) {
    Write-Host "  Puerto 8081 ocupado. Cerrando procesos..." -ForegroundColor Yellow
    $portFreed = Stop-ProcessOnPort -Port 8081
    if (-not $portFreed -or (Test-PortInUse -Port 8081)) {
        Write-Host "  No se pudo liberar el puerto 8081. Matando todos los procesos de Node..." -ForegroundColor Yellow
        Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
        Start-Sleep -Seconds 3
        if (Test-PortInUse -Port 8081) {
            Write-Host "  El puerto sigue ocupado. Puede haber problemas." -ForegroundColor Red
        } else {
            Write-Host "  Puerto 8081 liberado." -ForegroundColor Green
        }
    } else {
        Write-Host "  Puerto 8081 liberado." -ForegroundColor Green
    }
} else {
    Write-Host "  Puerto 8081 libre." -ForegroundColor Green
}

# ---------- PASO 2: Verificar / iniciar emulador ----------
$emulatorOk = Start-EmulatorIfNeeded
if (-not $emulatorOk) {
    Write-Host "`n========================================" -ForegroundColor Red
    Write-Host "    ERROR: No se pudo iniciar emulador" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    exit 1
}

# ---------- PASO 3: Cerrar app anterior ----------
Write-Host "`n[3/8] Cerrando app anterior..." -ForegroundColor Green
adb shell am force-stop com.restaurantapp 2>$null
Start-Sleep -Seconds 1
Write-Host "  App cerrada." -ForegroundColor Green

# ---------- PASO 4: Limpiar cache de la app ----------
Write-Host "`n[4/8] Limpiando cache de la app..." -ForegroundColor Green
adb shell pm clear com.restaurantapp 2>$null
Write-Host "  Cache limpiado." -ForegroundColor Green

# ---------- PASO 5: Iniciar Metro en ventana separada ----------
Write-Host "`n[5/8] Iniciando Metro bundler..." -ForegroundColor Green

if (Test-PortInUse -Port 8081) {
    Write-Host "  Cerrando Metro anterior..." -ForegroundColor Yellow
    Stop-ProcessOnPort -Port 8081 | Out-Null
    Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 5
    $killTimer = [Diagnostics.Stopwatch]::StartNew()
    while ((Test-PortInUse -Port 8081) -and ($killTimer.Elapsed.TotalSeconds -lt 15)) {
        Start-Sleep -Seconds 1
    }
    if (Test-PortInUse -Port 8081) {
        Write-Host "  No se pudo liberar el puerto 8081." -ForegroundColor Red
    } else {
        Write-Host "  Puerto 8081 liberado." -ForegroundColor Green
    }
}

Start-Process powershell -ArgumentList "-NoExit","-ExecutionPolicy","Bypass","-Command","Set-Location '$PWD'; npx react-native start --reset-cache" -WindowStyle Normal

$metroOk = Wait-ForMetro -TimeoutSeconds 60
if (-not $metroOk) {
    Write-Host "  Metro no respondio a tiempo." -ForegroundColor Red
    Write-Host "  Cerrando e intentando de nuevo..." -ForegroundColor Yellow
    exit 1
}

# ---------- PASO 6: Compilar e instalar ----------
Write-Host "`n[6/8] Compilando e instalando APK..." -ForegroundColor Green

try {
    npx react-native run-android --no-packager --port 8081
} catch {
    Write-Host "  Error con --no-packager, intentando sin flag..." -ForegroundColor Yellow
    npx react-native run-android --port 8081
}

# ---------- PASO 7: Forzar recarga limpia ----------
Write-Host "`n[7/8] Reiniciando app para conexion limpia..." -ForegroundColor Green
Start-Sleep -Seconds 3
adb shell am force-stop com.restaurantapp 2>$null
Start-Sleep -Seconds 1
adb shell am start -n com.restaurantapp/.MainActivity

Start-Sleep -Seconds 2
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "    APP INICIADA - Metro en otra ventana" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "Metro sigue corriendo en http://localhost:8081" -ForegroundColor Cyan
Write-Host "NO ejecutes 'npx react-native start' de nuevo." -ForegroundColor Yellow
Write-Host "Presiona 'r' en la ventana de Metro para recargar" -ForegroundColor Yellow
Write-Host "Presiona 'j' en la ventana de Metro para DevTools" -ForegroundColor Yellow
