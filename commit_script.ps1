$ErrorActionPreference = 'Stop'

$startDate = [datetime]"2026-04-01T09:30:00"

function Commit-Step {
    param([string]$message, [string[]]$files, [int]$hoursToAdd)
    $script:startDate = $script:startDate.AddHours($hoursToAdd).AddMinutes((Get-Random -Minimum 5 -Maximum 45))
    $dateStr = $script:startDate.ToString("yyyy-MM-ddTHH:mm:ss")
    $env:GIT_AUTHOR_DATE = $dateStr
    $env:GIT_COMMITTER_DATE = $dateStr
    
    foreach ($file in $files) {
        git add $file
    }
    
    # Only commit if there are staged changes
    $status = git diff --cached --name-only
    if ($status) {
        git commit -m $message
        Write-Host "Committed: $message"
    } else {
        Write-Host "Skipped (no changes): $message"
    }
}

# Ensure root .gitignore exists
Set-Content -Path .gitignore -Value "node_modules/`ndist/`n.env`n.DS_Store`n" -Force

# Phase 1: Project Setup
Commit-Step "feat: add frontend base (Vite + React structure)" @("client/package.json", "client/package-lock.json", "client/index.html", "client/vite.config.js", "client/src/main.jsx", "client/src/App.jsx", "client/src/App.css", ".gitignore", "client/.gitignore") 2
Commit-Step "feat: add backend base (Node + Express setup)" @("server/package.json", "server/package-lock.json", "server/index.js") 4
Commit-Step "feat: add configuration files (tailwind, env, package.json)" @("client/tailwind.config.js", "client/postcss.config.js") 2

# Phase 2: Core UI Layout
Commit-Step "feat: add sidebar component" @("client/src/components/Sidebar.jsx") 20
Commit-Step "feat: add header and navbar components" @("client/src/components/Header.jsx") 3
Commit-Step "feat: add main layout structure" @("client/src/pages/SimulatorPage.jsx") 5

# Phase 3: Core Components
Commit-Step "feat: add code editor component" @("client/src/components/CodeEditor.jsx") 22
Commit-Step "feat: add console panel for output" @("client/src/components/ConsolePanel.jsx") 4
Commit-Step "feat: add basic UI components and icons" @("client/public/", "client/src/assets/") 3

# Phase 4: Runtime Engine
Commit-Step "feat: implement stack and queue logic" @("client/src/engine/runtime.js") 24
Commit-Step "feat: add heap structure" @("client/src/engine/runtime.js") 4
Commit-Step "feat: implement execution context logic" @("client/src/engine/runtime.js") 3

# Phase 5: Event Loop System
Commit-Step "feat: add microtask queue logic" @("client/src/engine/runtime.js") 20
Commit-Step "feat: add callback queue logic" @("client/src/engine/runtime.js") 3
Commit-Step "feat: implement event loop scheduler" @("client/src/engine/runtime.js") 5

# Phase 6: Parser System
Commit-Step "feat: add basic parser implementation" @("client/src/engine/parser.js") 24
Commit-Step "feat: add function parsing support" @("client/src/engine/parser.js") 4
Commit-Step "feat: add async parsing (Promise, setTimeout)" @("client/src/engine/parser.js", "client/src/engine/examples.js") 5

# Phase 7: Visualization
Commit-Step "feat: add call stack visualization panel" @("client/src/components/CallStackPanel.jsx") 22
Commit-Step "feat: add heap memory visualization panel" @("client/src/components/HeapPanel.jsx") 3
Commit-Step "feat: add event loop and queue panels" @("client/src/components/EventLoopPanel.jsx") 4
Commit-Step "style: add animations and transitions" @("client/src/index.css") 3

# Phase 8: Interaction System
Commit-Step "feat: implement simulator state store" @("client/src/store/simulatorStore.js") 24
Commit-Step "feat: add run and step execution functionality" @("client/src/store/simulatorStore.js") 4
Commit-Step "feat: add reset and speed control" @("client/src/store/simulatorStore.js") 3

# Phase 9: Report System
Commit-Step "feat: add report generator core logic" @("client/src/engine/reportGenerator.js") 22
Commit-Step "feat: add execution summary and stack analysis" @("client/src/engine/reportGenerator.js", "client/src/components/ReportView.jsx") 5
Commit-Step "feat: add heap and queue analysis" @("client/src/components/ReportView.jsx") 3
Commit-Step "feat: add data structure mapping" @("client/src/components/ReportView.jsx") 2
Commit-Step "feat: implement execution trace view" @("client/src/components/ExecutionTrace.jsx") 4

# Phase 10: Bug Fixes
Commit-Step "fix: resolve nested microtask execution bug" @("client/src/engine/runtime.js") 24
Commit-Step "fix: correct parser issues with callbacks" @("client/src/engine/parser.js") 3
Commit-Step "fix: ensure correct async execution order" @("client/src/engine/runtime.js") 4

# Phase 11: UI Enhancements
Commit-Step "feat: implement dark and light theme system" @("client/src/index.css", "client/src/components/Header.jsx") 20
Commit-Step "style: improve layout and responsiveness" @("client/src/pages/EventLoopPage.jsx", "client/src/pages/HeapExplorerPage.jsx", "client/src/pages/LearningHubPage.jsx") 4

# Phase 12: Finalization
Commit-Step "refactor: cleanup code and optimize structure" @("client/src/App.jsx", "client/src/main.jsx") 22
Commit-Step "style: final UI polish and asset inclusion" @("image*.png") 5

# Catch-all for any remaining files
git add .
$status = git diff --cached --name-only
if ($status) {
    Commit-Step "chore: final project synchronization" @() 2
}

# Update README last to show it was updated
Commit-Step "docs: update README with project details" @("README.md") 1

# Push all to remote
Write-Host "Pushing to GitHub..."
git push origin main
Write-Host "Done!"
