# Responde às janelas de arquivo do Windows na mesa à parte (mesa.ps1): espera uma com o título dado, escreve o caminho e aperta o botão dela.
#   powershell -File janela.ps1 -titulo "Exportar mundos" -caminho C:\...\mundos.json [-segundos 40]
param([string]$titulo, [string]$caminho, [int]$segundos = 40)
Add-Type -TypeDefinition @'
using System; using System.Runtime.InteropServices; using System.Text; using System.Threading;
public static class Janela {
  delegate bool F(IntPtr h, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr OpenDesktop(string n, uint f, bool i, uint a);
  [DllImport("user32.dll", SetLastError = true)] static extern bool SetThreadDesktop(IntPtr d);
  [DllImport("user32.dll")] static extern bool EnumDesktopWindows(IntPtr d, F f, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h, F f, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, string l, uint f, uint t, out IntPtr r);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  static string Texto(IntPtr h) { var s = new StringBuilder(400); GetWindowText(h, s, 400); return s.ToString(); }
  static string Classe(IntPtr h) { var s = new StringBuilder(200); GetClassName(h, s, 200); return s.ToString(); }
  public static string Responde(string titulo, string caminho, int segundos) {
    string r = "não abriu janela com o título " + titulo; var t = new Thread(() => {
      var fim = DateTime.Now.AddSeconds(segundos); IntPtr d = IntPtr.Zero;
      while (DateTime.Now < fim) { Thread.Sleep(300); if (d == IntPtr.Zero) { d = OpenDesktop("Terraveu-teste", 0, false, 0x01FF); if (d == IntPtr.Zero) continue; SetThreadDesktop(d); }
        IntPtr j = IntPtr.Zero; EnumDesktopWindows(d, (h, l) => { if (IsWindowVisible(h) && Texto(h) == titulo && Classe(h) == "#32770") { j = h; return false; } return true; }, IntPtr.Zero); if (j == IntPtr.Zero) continue;
        Thread.Sleep(1200); IntPtr e = IntPtr.Zero; EnumChildWindows(j, (h, l) => { if (Classe(h) == "Edit" && IsWindowVisible(h)) { e = h; return false; } return true; }, IntPtr.Zero); if (e == IntPtr.Zero) { r = "a janela não tem campo de nome"; return; }
        string antes = Texto(e); IntPtr q; SendMessageTimeout(e, 0x000C, IntPtr.Zero, caminho, 2, 3000, out q); Thread.Sleep(400); PostMessage(j, 0x0111, (IntPtr)1, IntPtr.Zero); // WM_SETTEXT, e o botão principal
        r = "janela \"" + titulo + "\" respondida"; return; }
    }); t.Start(); t.Join(); return r;
  }
}
'@
[Console]::OutputEncoding = [Text.Encoding]::UTF8
[Janela]::Responde($titulo, $caminho, $segundos)
