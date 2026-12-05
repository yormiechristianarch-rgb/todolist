# Push all project files to an EMPTY GitHub repo via the Contents API (file by file)
# Then use tree/commit for efficiency after the first commit seeds the repo.

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class CredReader2 {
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

$TOKEN = [CredReader2]::GetToken("git:https://github.com")
if (-not $TOKEN -or $TOKEN.Length -lt 10) { Write-Error "No token"; exit 1 }
Write-Host "Token OK (len=$($TOKEN.Length))"

$OWNER    = "yormiechristianarch-rgb"
$REPO     = "todolist"
$BRANCH   = "main"
$BASE     = "C:\Users\PC\Documents\Projects all my work\todolist"
$API      = "https://api.github.com"

$H = @{
    Authorization = "token $TOKEN"
    "User-Agent"  = "TaskFlow/1.0"
    Accept        = "application/vnd.github.v3+json"
    "Content-Type"= "application/json"
}

# Verify auth
$me = Invoke-RestMethod -Uri "$API/user" -Headers $H
Write-Host "Auth: $($me.login)"

# Collect files (exclude node_modules, dist, .git, tmp scripts)
$SKIP = @("node_modules","dist",".git","gh_token.tmp","read_cred.ps1","get_token.ps1","push_to_github.ps1","push_v2.ps1")
$files = Get-ChildItem -Path $BASE -Recurse -File | Where-Object {
    $p = $_.FullName; $skip = $false
    foreach ($s in $SKIP) { if ($p -like "*\$s\*" -or $p -like "*\$s" -or $_.Name -eq $s) { $skip=$true; break } }
    -not $skip
}
Write-Host "Files to push: $($files.Count)"

$i = 0
$COMMIT_MSG = "Build full-stack Todo List Management System"

foreach ($file in $files) {
    $i++
    $rel = $file.FullName.Substring($BASE.Length).TrimStart('\').Replace('\','/')
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $b64   = [Convert]::ToBase64String($bytes)

    # Check if file already exists (to get its SHA for update)
    $existingSha = $null
    try {
        $existing = Invoke-RestMethod -Uri "$API/repos/$OWNER/$REPO/contents/$rel`?ref=$BRANCH" -Headers $H -ErrorAction Stop
        $existingSha = $existing.sha
    } catch {}

    $body = @{ message = $COMMIT_MSG; content = $b64; branch = $BRANCH }
    if ($existingSha) { $body.sha = $existingSha }
    $json = $body | ConvertTo-Json

    try {
        Invoke-RestMethod -Uri "$API/repos/$OWNER/$REPO/contents/$rel" -Method PUT -Headers $H -Body $json | Out-Null
        Write-Host "[$i/$($files.Count)] OK  $rel"
    } catch {
        $errMsg = $_.Exception.Message
        Write-Host "[$i/$($files.Count)] ERR $rel => $errMsg"
    }
}

Write-Host "`n=== DONE: https://github.com/$OWNER/$REPO ==="
