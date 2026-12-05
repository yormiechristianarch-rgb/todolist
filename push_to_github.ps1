# Push all project files to GitHub via REST API
# Reads the stored OAuth token and uploads each file

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class CredReader {
    [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
    public struct CREDENTIAL {
        public uint Flags; public uint Type;
        [MarshalAs(UnmanagedType.LPWStr)] public string TargetName;
        [MarshalAs(UnmanagedType.LPWStr)] public string Comment;
        public long LastWritten; public uint CredentialBlobSize;
        public IntPtr CredentialBlob; public uint Persist;
        public uint AttributeCount; public IntPtr Attributes;
        [MarshalAs(UnmanagedType.LPWStr)] public string TargetAlias;
        [MarshalAs(UnmanagedType.LPWStr)] public string UserName;
    }
    [DllImport("advapi32", SetLastError=true, CharSet=CharSet.Unicode)]
    public static extern bool CredRead(string target, uint type, int flags, out IntPtr credential);
    [DllImport("advapi32")] public static extern void CredFree(IntPtr cred);
    public static string GetToken(string target) {
        IntPtr p = IntPtr.Zero;
        if (!CredRead(target, 1, 0, out p)) return null;
        var c = (CREDENTIAL)Marshal.PtrToStructure(p, typeof(CREDENTIAL));
        byte[] blob = new byte[c.CredentialBlobSize];
        if (c.CredentialBlobSize > 0) Marshal.Copy(c.CredentialBlob, blob, 0, blob.Length);
        CredFree(p);
        return System.Text.Encoding.Unicode.GetString(blob);
    }
}
"@

$TOKEN = [CredReader]::GetToken("git:https://github.com")
if (-not $TOKEN -or $TOKEN.Length -lt 10) {
    Write-Error "Could not retrieve GitHub token"
    exit 1
}
Write-Host "Token retrieved (length=$($TOKEN.Length))"

$REPO_OWNER = "yormiechristianarch-rgb"
$REPO_NAME  = "todolist"
$BRANCH     = "main"
$BASE_PATH  = "C:\Users\PC\Documents\Projects all my work\todolist"
$API_BASE   = "https://api.github.com"

$HEADERS = @{
    Authorization = "token $TOKEN"
    "User-Agent"  = "TaskFlow-Push/1.0"
    Accept        = "application/vnd.github.v3+json"
    "Content-Type"= "application/json"
}

# --- Verify auth ---
$me = Invoke-RestMethod -Uri "$API_BASE/user" -Headers $HEADERS
Write-Host "Authenticated as: $($me.login)"

# --- Get current HEAD SHA ---
$refResp = Invoke-RestMethod -Uri "$API_BASE/repos/$REPO_OWNER/$REPO_NAME/git/refs/heads/$BRANCH" -Headers $HEADERS
$HEAD_SHA = $refResp.object.sha
Write-Host "Current HEAD: $HEAD_SHA"

# --- Get base tree SHA ---
$commitResp = Invoke-RestMethod -Uri "$API_BASE/repos/$REPO_OWNER/$REPO_NAME/git/commits/$HEAD_SHA" -Headers $HEADERS
$BASE_TREE_SHA = $commitResp.tree.sha
Write-Host "Base tree: $BASE_TREE_SHA"

# --- Collect all files to upload (exclude node_modules, dist, .git, tmp files) ---
$EXCLUDES = @("node_modules", "dist", ".git", "gh_token.tmp", "read_cred.ps1", "get_token.ps1", "push_to_github.ps1")

$allFiles = Get-ChildItem -Path $BASE_PATH -Recurse -File | Where-Object {
    $path = $_.FullName
    $skip = $false
    foreach ($ex in $EXCLUDES) {
        if ($path -like "*\$ex\*" -or $path -like "*\$ex") { $skip = $true; break }
        if ($_.Name -eq $ex) { $skip = $true; break }
    }
    -not $skip
}

Write-Host "Files to upload: $($allFiles.Count)"

# --- Create blobs for each file ---
$treeEntries = @()
$i = 0
foreach ($file in $allFiles) {
    $i++
    $relativePath = $file.FullName.Substring($BASE_PATH.Length).TrimStart('\').Replace('\', '/')
    
    # Read as bytes to handle binary files
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    
    # Determine if text or binary
    $isBinary = $false
    foreach ($b in $bytes[0..[Math]::Min(512, $bytes.Length - 1)]) {
        if ($b -eq 0) { $isBinary = $true; break }
    }
    
    if ($isBinary) {
        $content = [Convert]::ToBase64String($bytes)
        $encoding = "base64"
    } else {
        $content = [Convert]::ToBase64String($bytes)
        $encoding = "base64"
    }
    
    Write-Host "[$i/$($allFiles.Count)] $relativePath"
    
    $blobBody = @{ content = $content; encoding = $encoding } | ConvertTo-Json
    $blobResp = Invoke-RestMethod -Uri "$API_BASE/repos/$REPO_OWNER/$REPO_NAME/git/blobs" `
        -Method POST -Headers $HEADERS -Body $blobBody
    
    $treeEntries += @{
        path = $relativePath
        mode = "100644"
        type = "blob"
        sha  = $blobResp.sha
    }
}

Write-Host "`nAll blobs created. Building tree..."

# --- Create new tree ---
$treeBody = @{
    base_tree = $BASE_TREE_SHA
    tree      = $treeEntries
} | ConvertTo-Json -Depth 10

$newTree = Invoke-RestMethod -Uri "$API_BASE/repos/$REPO_OWNER/$REPO_NAME/git/trees" `
    -Method POST -Headers $HEADERS -Body $treeBody
Write-Host "New tree SHA: $($newTree.sha)"

# --- Create commit ---
$commitBody = @{
    message = "Build full-stack Todo List Management System"
    tree    = $newTree.sha
    parents = @($HEAD_SHA)
    author  = @{
        name  = "yormiechristianarch-rgb"
        email = "yormiechristianarch@gmail.com"
        date  = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    }
} | ConvertTo-Json

$newCommit = Invoke-RestMethod -Uri "$API_BASE/repos/$REPO_OWNER/$REPO_NAME/git/commits" `
    -Method POST -Headers $HEADERS -Body $commitBody
Write-Host "New commit SHA: $($newCommit.sha)"

# --- Update the branch ref ---
$refBody = @{ sha = $newCommit.sha; force = $false } | ConvertTo-Json
$refUpdate = Invoke-RestMethod -Uri "$API_BASE/repos/$REPO_OWNER/$REPO_NAME/git/refs/heads/$BRANCH" `
    -Method PATCH -Headers $HEADERS -Body $refBody
Write-Host "Branch updated: $($refUpdate.object.sha)"

Write-Host "`n=== SUCCESS: All files pushed to https://github.com/$REPO_OWNER/$REPO_NAME ==="
