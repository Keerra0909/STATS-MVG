$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Open("C:\Users\nzakh\Desktop\Guia_Para_IT_Powerline.txt")
$doc.SaveAs([ref]"C:\Users\nzakh\Desktop\Guia_Para_IT_Powerline.pdf", [ref]17)
$doc.Close()
$word.Quit()
