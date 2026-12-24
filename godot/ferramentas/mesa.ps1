# Abre um programa numa área de trabalho do Windows à parte, invisível: nenhuma janela na tela de quem usa o computador e nenhum foco roubado.
#   powershell -File mesa.ps1 -linha '"C:\...\programa.exe" argumentos' [-pasta C:\...]
# A saída do programa passa por aqui. Pela entrada aceita comandos para a janela dele: "desce W", "sobe W", "move 640 700", "aperta 1", "solta 1" (1 esquerdo, 2 direito), "fecha". Sai com o código do programa.
param([string]$linha, [string]$pasta = (Get-Location).Path)
Add-Type -TypeDefinition @'
using System; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Text; using System.Threading;
public static class Mesa {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct SI { public int cb; public string r, desk, title; public int x, y, w, h, cx, cy, fill, flags; public short show, cb2; public IntPtr r2, i, o, e; }
  [StructLayout(LayoutKind.Sequential)] struct PI { public IntPtr p, t; public uint pid, tid; }
  [StructLayout(LayoutKind.Sequential)] public struct R { public int a, b, c, d; }
  delegate bool F(IntPtr h, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr CreateDesktop(string n, IntPtr d, IntPtr m, int f, uint a, IntPtr s);
  [DllImport("user32.dll", SetLastError = true)] static extern bool SetThreadDesktop(IntPtr d);
  [DllImport("user32.dll")] static extern bool CloseDesktop(IntPtr d);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern bool CreateProcess(string a, StringBuilder c, IntPtr p, IntPtr t, bool inh, uint f, IntPtr env, string dir, ref SI si, out PI pi);
  [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int n);
  [DllImport("kernel32.dll")] static extern bool SetHandleInformation(IntPtr h, int m, int f);
  [DllImport("kernel32.dll")] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll")] static extern bool GetExitCodeProcess(IntPtr h, out uint c);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] static extern uint MapVirtualKey(uint c, uint t);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] static extern bool EnumDesktopWindows(IntPtr d, F f, IntPtr l);
  static readonly Dictionary<string, int> VK = new Dictionary<string, int> { { "Enter", 13 }, { "Esc", 27 }, { "Espaco", 32 }, { "F3", 114 }, { "F12", 123 }, { "Shift", 16 } };
  static IntPtr Acha(IntPtr d, uint pid) { IntPtr r = IntPtr.Zero; EnumDesktopWindows(d, (h, l) => { uint q; R z; GetWindowThreadProcessId(h, out q); if (q == pid && IsWindowVisible(h) && GetWindowRect(h, out z) && z.c - z.a > 200) { r = h; return false; } return true; }, IntPtr.Zero); return r; }
  public static int Roda(string linha, string pasta) {
    IntPtr d = CreateDesktop("Terraveu-teste", IntPtr.Zero, IntPtr.Zero, 0, 0x01FF, IntPtr.Zero); if (d == IntPtr.Zero) throw new Exception("não consegui criar a área de trabalho: " + Marshal.GetLastWin32Error());
    SI si = new SI(); si.cb = Marshal.SizeOf(typeof(SI)); si.desk = "Terraveu-teste"; si.flags = 0x100; si.i = IntPtr.Zero; si.o = GetStdHandle(-11); si.e = GetStdHandle(-12); SetHandleInformation(si.o, 1, 1); SetHandleInformation(si.e, 1, 1); PI pi;
    if (!CreateProcess(null, new StringBuilder(linha), IntPtr.Zero, IntPtr.Zero, true, 0x08000000, IntPtr.Zero, pasta, ref si, out pi)) throw new Exception("não abriu: " + Marshal.GetLastWin32Error());
    Console.WriteLine("mesa: processo " + pi.pid); Thread t = new Thread(() => Comandos(d, pi.pid)); t.IsBackground = true; t.Start(); WaitForSingleObject(pi.p, 0xFFFFFFFF); uint c; GetExitCodeProcess(pi.p, out c); CloseDesktop(d); return unchecked((int)c);
  }
  static void Comandos(IntPtr d, uint pid) {
    SetThreadDesktop(d); IntPtr h = IntPtr.Zero; int x = 640, y = 360, b = 0; string s;
    while ((s = Console.In.ReadLine()) != null) {
      string[] a = s.Trim().Split(' '); if (h == IntPtr.Zero) { h = Acha(d, pid); if (h != IntPtr.Zero) PostMessage(h, 0x06, (IntPtr)1, IntPtr.Zero); } // avisa a janela que ela está ativa: o Godot ignora o mouse numa janela inativa
      if (a[0] == "desce" || a[0] == "sobe") { int v = VK.ContainsKey(a[1]) ? VK[a[1]] : a[1][0]; long k = 1 | ((long)MapVirtualKey((uint)v, 0) << 16); if (a[0] == "sobe") k |= 0xC0000000L; PostMessage(h, a[0] == "desce" ? 0x100u : 0x101u, (IntPtr)v, (IntPtr)k); }
      else if (a[0] == "fecha") PostMessage(h, 0x10, IntPtr.Zero, IntPtr.Zero);
      else { uint m = 0x200; if (a[0] == "move") { x = int.Parse(a[1]); y = int.Parse(a[2]); } else { int q = int.Parse(a[1]); if (a[0] == "aperta") { b |= q; m = q == 1 ? 0x201u : 0x204u; } else { b &= ~q; m = q == 1 ? 0x202u : 0x205u; } } PostMessage(h, m, (IntPtr)b, (IntPtr)((y << 16) | (x & 0xFFFF))); }
      Console.WriteLine("mesa: feito " + s + " " + h);
    }
  }
}
'@
exit [Mesa]::Roda($linha, $pasta)
