export default async (req) => {
  const url = new URL(req.url)
  const target = url.searchParams.get('url')
  if(!target) return new Response('missing ?url=',{status:400})
  const upstream = await fetch(target,{
    headers:{
      'user-agent':req.headers.get('user-agent')||''
    }
  })
  const newHeaders = new Headers(upstream.headers)
  // 删掉阻止iframe的头
  newHeaders.delete('X-Frame-Options')
  newHeaders.delete('Content-Security-Policy')
  let body = upstream.body
  // 如果是html，注入base标签修复相对资源
  const ct = newHeaders.get('content-type')||''
  if(ct.includes('text/html')){
    let txt = await upstream.text()
    txt = `<base href="https://www.1yunpan.com">` + txt
    body = txt
  }
  return new Response(body,{
    status:upstream.status,
    headers:newHeaders
  })
}
export const config = {path:"/proxy"}
