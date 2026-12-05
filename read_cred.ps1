Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class CredMan3 {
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
    public static string[] ReadCred(string target) {
        IntPtr p = IntPtr.Zero;
        bool ok = CredRead(target, 1, 0, out p);
        int err = Marshal.GetLastWin32Error();
        if (!ok) return new string[]{"FAIL", err.ToString()};
        var c = (CREDENTIAL)Marshal.PtrToStructure(p, typeof(CREDENTIAL));
        byte[] blob = new byte[c.CredentialBlobSize];
        if (c.CredentialBlobSize > 0) Marshal.Copy(c.CredentialBlob, blob, 0, blob.Length);
        CredFree(p);
        return new string[]{"OK", c.UserName ?? "", System.Text.Encoding.Unicode.GetString(blob)};
    }
}
"@

$targets = @("git:https://github.com", "git:https://yormiechristianarch-rgb@github.com")
foreach ($t in $targets) {
    $r = [CredMan3]::ReadCred($t)
    Write-Host "Target: $t => Status=$($r[0]) User=$($r[1]) PassLen=$($r[2].Length)"
    if ($r[0] -eq "OK" -and $r[2].Length -gt 0) {
        # Show first 8 chars to identify token type
        $preview = $r[2].Substring(0, [Math]::Min(8, $r[2].Length))
        Write-Host "  Token preview: $preview..."
    }
}
