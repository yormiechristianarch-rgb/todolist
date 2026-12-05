Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class CredMan4 {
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

$token = [CredMan4]::GetToken("git:https://github.com")
$token | Out-File -FilePath "C:\Users\PC\Documents\Projects all my work\todolist\gh_token.tmp" -Encoding ascii -NoNewline
Write-Host "Token written, length=$($token.Length)"
