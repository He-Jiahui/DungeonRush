// Load the source's eight camera angles per tree. Keep the rest of _bakeImpostors:
// it creates the live billboard, its shadow materials and the shared quad.
export function useBakedImpostors(source,native){
  const start=source.indexOf('    const mkRT = (srgb)');
  const end=source.indexOf('    this.impMaterial =',start);
  if(start<0||end<=start)throw Error('Unknown Vale impostor initialization');
  const bind=`this.impA={texture:cached.a};this.impB={texture:cached.b};`;
  const setup=native?`const cached=this.pipe.baked.sets.impostors;${bind}`:
    `const cached=!FILM && this.pipe.baked?.sets.impostors;
     if(cached){${bind}}else{${source.slice(start,end)}}`;
  return source.slice(0,start)+setup+'\n'+source.slice(end);
}
