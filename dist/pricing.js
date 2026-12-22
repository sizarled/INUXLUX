function bill(c){
 if(!Array.isArray(c)||c.length!==6||!c.every(q=>Number.isSafeInteger(q)&&q>=0&&q<=99999))throw Error('quantity')
 const n=c.reduce((a,b)=>a+b,0),prices=n>=10?[200,250,300,100,125,150]:[250,300,350,150,200,250]
 const subtotal=c.reduce((a,q,i)=>a+q*prices[i],0),discount=n<10?50*Math.max(0,n-1):0
 return {n,prices,subtotal,discount,total:subtotal-discount,mode:n>=10?'الجملة':'التقسيط'}
}
