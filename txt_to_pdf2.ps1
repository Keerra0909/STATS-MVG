$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Open("C:\Users\nzakh\Desktop\Propuesta_Ejecutiva_WhatsApp.txt")
$doc.SaveAs([ref]"C:\Users\nzakh\Desktop\Propuesta_Ejecutiva_Powerline.pdf", [ref]17)
$doc.Close()
$word.Quit()
