const X=(g,x0,x1,u)=>g[0]===90&&g[1]?x1+g[1]*u:x0+Math.min(g[0]+(g[0]===45&&g[1]?.6:0),90)/90*(x1-x0);
if(typeof module!=='undefined')module.exports={X};
