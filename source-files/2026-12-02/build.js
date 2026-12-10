const fs=require('fs'),path=require('path'),babel=require('@babel/core');
const src=process.argv[2],out=process.argv[3];
fs.rmSync(out,{recursive:true,force:true});
fs.cpSync(src,out,{recursive:true});
fs.mkdirSync(out+'/vendor',{recursive:true});
fs.copyFileSync('node_modules/react/umd/react.production.min.js',out+'/vendor/react.production.min.js');
fs.copyFileSync('node_modules/react-dom/umd/react-dom.production.min.js',out+'/vendor/react-dom.production.min.js');
const compiled=new Set();
function comp(f){ if(compiled.has(f))return; compiled.add(f);
  const r=babel.transformFileSync(path.join(src,f),{presets:[[require.resolve('@babel/preset-react'),{}]],sourceType:'script',compact:false,babelrc:false,configFile:false});
  fs.writeFileSync(path.join(out,f.replace(/\.jsx$/,'.js')),'(0,eval)('+JSON.stringify(r.code+'\n//# sourceURL='+f)+');');}
for(const h of ['index.html','index-v2.html']){
  let html=fs.readFileSync(path.join(src,h),'utf8');
  html=html.replace(/<script src="https:\/\/unpkg\.com\/react@[^"]*"[^>]*><\/script>/,'<script src="vendor/react.production.min.js"></script>')
   .replace(/<script src="https:\/\/unpkg\.com\/react-dom@[^"]*"[^>]*><\/script>/,'<script src="vendor/react-dom.production.min.js"></script>')
   .replace(/<script src="https:\/\/unpkg\.com\/@babel\/standalone[^"]*"[^>]*><\/script>\s*/,'')
   .replace(/<script type="text\/babel" src="([^"]+)\.jsx"([^>]*)><\/script>/g,(m,n)=>{comp(n+'.jsx');return `<script src="${n}.js"></script>`;});
  html=html.replace(/<script type="text\/babel">([\s\S]*?)<\/script>/g,(m,c)=>{const r=babel.transformSync(c,{presets:[[require.resolve('@babel/preset-react'),{}]],sourceType:'script',babelrc:false,configFile:false});return '<script>(0,eval)('+JSON.stringify(r.code).replace(/</g,'\\u003c')+');</script>';});
  fs.writeFileSync(path.join(out,h),html);
}
console.log('compiled',compiled.size);
