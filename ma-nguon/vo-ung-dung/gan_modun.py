import pathlib
css = """.modun{display:flex;gap:4px;background:rgba(0,0,0,.25);border-radius:12px;padding:4px;margin:0 0 6px}.modun button{flex:1;border:0;background:none;color:#9FC2B4;font-size:12px;font-weight:700;padding:7px 4px;border-radius:9px;cursor:pointer;line-height:1.25}.modun button.on{background:#1F7A57;color:#fff}.modun.an{display:none}
"""
def sw(on):
    def b(k, t):
        return '<button class="' + ('on' if k == on else '') + '" onclick="parent.postMessage({mo:&quot;' + k + '&quot;},&quot;*&quot;)">' + t + '</button>'
    return ('<div class="modun" id="modun">' + b('vb', '✉ Văn bản đến') + b('phieu', '▤ Phiếu: xe, phép…') + '</div>'
            '<script>if(window.parent===window)document.getElementById("modun").classList.add("an");</script>\n')
p = pathlib.Path('/home/user/phieutt/index.html'); s = p.read_text()
if 'class="modun"' not in s:
    s = s.replace('</style>', css + '</style>', 1).replace('  <div class="nhan">LÀM VIỆC</div>', sw('phieu') + '  <div class="nhan">LÀM VIỆC</div>', 1)
    p.write_text(s)
p = pathlib.Path('/home/user/trolyvb/src/index.html'); s = p.read_text()
if 'class="modun"' not in s:
    s = s.replace('/*CSS*/', '/*CSS*/\n' + css, 1).replace('  <div class="nhan">LÀM VIỆC</div>', sw('vb') + '  <div class="nhan">LÀM VIỆC</div>', 1)
    p.write_text(s)
