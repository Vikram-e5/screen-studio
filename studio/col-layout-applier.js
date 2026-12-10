(function(){
  var NATIVE={"F2F Audit|Request View":1,"PCR|PCR View":1,"Audit|F2F Audit":1};
  function tracks(s){var out=[],d=0,cur="";for(var i=0;i<s.length;i++){var c=s[i];if(c==="(")d++;if(c===")")d--;if(/\s/.test(c)&&d===0){if(cur){out.push(cur);cur="";}}else cur+=c;}if(cur)out.push(cur);return out;}
  function gridEls(){return Array.prototype.slice.call(document.querySelectorAll('[style*="grid-template-columns"]'));}
  function orig(el){var cur=el.style.gridTemplateColumns;if(el.dataset.clApplied!==cur){el.dataset.clOrig=cur;}return el.dataset.clOrig||cur;}
  function label(n){return (n.textContent||"").replace(/\s+/g," ").trim();}
  function apply(cat,L){
    var all=gridEls().filter(function(e){return e.children.length===cat.length;});
    var heads=all.filter(function(e){var m=0;for(var i=0;i<cat.length;i++){if(label(e.children[i])===cat[i].label)m++;}return m>=Math.ceil(cat.length*0.7);});
    if(!heads.length)return;
    var keys=cat.map(function(c){return c.key;});
    var order=(L.order||[]).filter(function(k){return keys.indexOf(k)>-1;});keys.forEach(function(k){if(order.indexOf(k)<0)order.push(k);});
    var hidden=L.hidden||{};var vis=order.filter(function(k){return !hidden[k];});
    heads.forEach(function(H){
      var tpl=orig(H),tr=tracks(tpl);if(tr.length!==cat.length)return;
      var scope=H.parentElement&&H.parentElement.parentElement||H.parentElement;
      var group=all.filter(function(e){return scope.contains(e)&&e.children.length===cat.length&&orig(e)===tpl;});
      var next=vis.map(function(k){return tr[keys.indexOf(k)];}).join(" ");
      group.forEach(function(e){
        e.style.gridTemplateColumns=next;e.dataset.clApplied=next;
        for(var i=0;i<e.children.length;i++){var ch=e.children[i],p=vis.indexOf(keys[i]);
          if(p<0){ch.style.display="none";}else{if(ch.style.display==="none")ch.style.display="";ch.style.order=String(p);} }
        var fL0=Math.min(L.frozen||0,vis.length),fR0=Math.min(L.frozenR||0,vis.length-fL0);
        if(fL0||fR0||e.dataset.clSt){
          var cs=getComputedStyle(e),w=cs.gridTemplateColumns.split(" ").map(parseFloat),gap=parseFloat(cs.columnGap)||0,pl=parseFloat(cs.paddingLeft)||0,pr=parseFloat(cs.paddingRight)||0;
          var bg=heads.indexOf(e)>-1?"#f8fafc":"#fff";
          var sum=function(x,y){var t=0;for(var j=x;j<y;j++)t+=(w[j]||0);return t;};
          var set=function(el,k,v){if(el.style[k]!==v)el.style[k]=v;};
          for(var i2=0;i2<e.children.length;i2++){var c2=e.children[i2],q=vis.indexOf(keys[i2]);
            if(q>=0&&q<fL0){set(c2,"position","sticky");set(c2,"left",(pl+sum(0,q)+gap*q)+"px");set(c2,"right","");set(c2,"zIndex","3");set(c2,"background",bg);c2.dataset.clSticky="1";}
            else if(q>=0&&fR0&&q>=vis.length-fR0){set(c2,"position","sticky");set(c2,"right",(pr+sum(q+1,vis.length)+gap*(vis.length-1-q))+"px");set(c2,"left","");set(c2,"zIndex","3");set(c2,"background",bg);c2.dataset.clSticky="1";}
            else if(c2.dataset.clSticky){set(c2,"position","");set(c2,"left","");set(c2,"right","");set(c2,"zIndex","");set(c2,"background","");delete c2.dataset.clSticky;}
          }
          if(fL0||fR0)e.dataset.clSt="1";else delete e.dataset.clSt;
        }
      });
    });
  }
  var busy=false,raf=0;
  var hits=[],dead=false;
  function run(){if(busy||dead)return;var now=Date.now();hits=hits.filter(function(t){return now-t<3000;});hits.push(now);if(hits.length>20){dead=true;try{obs.disconnect();}catch(e){}return;}busy=true;try{
    var L=window.__colLayouts||{};
    Object.keys(L).forEach(function(key){
      if(key==="_home"||NATIVE[key]||!L[key]||!L[key].std)return;
      var p=key.split("|");var cat=null;try{cat=window.rcdCatalog&&window.rcdCatalog(p[0],p[1],p[2]);}catch(e){}
      if(cat&&cat.length)apply(cat,L[key].std);
    });
  }catch(e){}finally{busy=false;}}
  function sched(){clearTimeout(raf);raf=setTimeout(run,150);}
  var obs={disconnect:function(){clearInterval(iv);}};var iv=setInterval(function(){if(!document.hidden&&Object.keys(window.__colLayouts||{}).length)run();},900);
  document.addEventListener("colLayoutsChange",sched);document.addEventListener("demoVersionChange",sched);
  window.__applyColLayouts=run;sched();
})();
