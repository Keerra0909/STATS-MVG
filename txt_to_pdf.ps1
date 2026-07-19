$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Open("C:\Users\nzakh\Desktop\Guion_Junta_WhatsApp.txt")
$doc.SaveAs([ref]"C:\Users\nzakh\Desktop\Estrategia_Junta_Powerline.pdf", [ref]17)
$doc.Close()
$word.Quit()
