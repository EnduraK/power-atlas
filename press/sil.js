/* one country as a tree of ages: babies at the bottom, the oldest at the top; the line is the day he took power */
function sil(d,o){const W=o.w,H=o.h,top=90,k=W/2/o.max,Y=a=>H-a/top*H,A=d.a,n=A.length,
 /* people per one year of age, read smoothly between the five-year groups */
 pt=[[0,A[0]*1.02],...A.slice(0,16).map((v,i)=>[i*5+2.5,v]),[82,A[16]*.62],[87,A[16]*.2],[90,0]],
 N=pt.length,dx=[],m=[],t=[],f=a=>{if(a>=90)return 0;let i=1;while(i<N-1&&a>pt[i][0])i++;const[x0,y0]=pt[i-1],[x1,y1]=pt[i],h=x1-x0,u=(a-x0)/h,u2=u*u,u3=u2*u;return Math.max(0,(2*u3-3*u2+1)*y0+(u3-2*u2+u)*h*t[i-1]+(3*u2-2*u3)*y1+(u3-u2)*h*t[i])},
 path=(a0,a1)=>{const R=[],L=[];for(let a=a0;a<=a1+1e-6;a+=.5){R.push(`${(W/2+f(a)*k).toFixed(2)},${Y(a).toFixed(2)}`);L.unshift(`${(W/2-f(a)*k).toFixed(2)},${Y(a).toFixed(2)}`)}const e=a1;R.push(`${(W/2+f(e)*k).toFixed(2)},${Y(e).toFixed(2)}`);L.unshift(`${(W/2-f(e)*k).toFixed(2)},${Y(e).toFixed(2)}`);return'M'+[...R,...L].join('L')+'Z'};
 for(let i=0;i<N-1;i++){dx[i]=pt[i+1][0]-pt[i][0];m[i]=(pt[i+1][1]-pt[i][1])/dx[i]}t[0]=m[0];t[N-1]=m[N-2];for(let i=1;i<N-1;i++)t[i]=m[i-1]*m[i]<=0?0:3*(dx[i-1]+dx[i])/((2*dx[i]+dx[i-1])/m[i-1]+(dx[i]+2*dx[i-1])/m[i]);
 return{up:path(Math.min(d.y,90),90),dn:d.y>.05?path(0,Math.min(d.y,90)):'',ly:Y(d.y),half:f(d.y)*k,Y,f,k}}
if(typeof module!=='undefined')module.exports=sil;
