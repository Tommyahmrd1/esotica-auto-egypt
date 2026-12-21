(()=>{
  const panel=document.getElementById('offersPanel')
  if(!panel||Date.now()>=Date.parse('2027-02-01T00:00:00+02:00'))return
  const style=document.createElement('style')
  style.textContent=`
    #offersGrid>.empty-offers{display:none}
    .newyear27{display:flex;align-items:center;justify-content:space-between;gap:22px;flex-wrap:wrap;background:linear-gradient(90deg,#060d18ee,#111826cf),url('/rewards27/winter.webp') center 60%/cover;color:white;padding:clamp(22px,4vw,46px);border-radius:18px;border:1px solid #e8c98855;margin-bottom:24px}
    .newyear27 h2{color:#ffdf9d;font-size:clamp(24px,3vw,37px);margin:0 0 8px}
    .newyear27 p{font-size:16px;color:#fff;margin:0;line-height:1.7}
  `
  document.head.append(style)
  const banner=document.createElement('div')
  banner.className='newyear27'
  banner.innerHTML='<div><h2>Esotica Rewards 2027</h2><p></p></div><a class="btn btn-gold" href="/rewards"></a>'
  function render(){
    const en=document.documentElement.lang.startsWith('en')
    banner.querySelector('p').textContent=en?'New Year gifts for invited customers of our Third Settlement Industrial Area branch.':'هدايا السنة الجديدة لعملاء فرع المنطقة الصناعية بالتجمع الثالث اللي وصلتهم دعوة خاصة.'
    banner.querySelector('a').textContent=en?'Explore the gifts':'اكتشف الهدايا'
  }
  render()
  panel.prepend(banner)
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()