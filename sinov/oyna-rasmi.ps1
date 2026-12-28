param([string]$qism,[string]$fayl)
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;using System.Text;using System.Runtime.InteropServices;
public class W{public delegate bool F(IntPtr h,IntPtr l);[DllImport("user32.dll")]public static extern bool EnumWindows(F f,IntPtr l);[DllImport("user32.dll")]public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport("user32.dll")]public static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll")]public static extern int GetClassName(IntPtr h,StringBuilder s,int n);[DllImport("user32.dll")]public static extern bool PrintWindow(IntPtr h,IntPtr d,uint f);[DllImport("user32.dll")]public static extern bool SetProcessDPIAware();public struct R{public int l,t,r,b;}[DllImport("user32.dll")]public static extern bool GetWindowRect(IntPtr h,out R r);}
"@
[void][W]::SetProcessDPIAware()
$script:o=[IntPtr]::Zero
$cb=[W+F]{param($h,$l) $p=0;[void][W]::GetWindowThreadProcessId($h,[ref]$p);$s=New-Object Text.StringBuilder 99;[void][W]::GetClassName($h,$s,99);if([W]::IsWindowVisible($h) -and $s.ToString() -eq 'Chrome_WidgetWin_1' -and $p -eq [uint32]$qism){$script:o=$h};$true}
[void][W]::EnumWindows($cb,[IntPtr]::Zero)
if($script:o -eq [IntPtr]::Zero){Write-Output 'oyna topilmadi';exit 1}
$r=New-Object W+R;[void][W]::GetWindowRect($script:o,[ref]$r)
$b=New-Object Drawing.Bitmap ($r.r-$r.l),($r.b-$r.t);$g=[Drawing.Graphics]::FromImage($b);$d=$g.GetHdc();[void][W]::PrintWindow($script:o,$d,2);$g.ReleaseHdc($d);$b.Save($fayl);Write-Output "$($r.l) $($r.t) $($r.r) $($r.b)"
