export default { root: new URL('.', import.meta.url).pathname, esbuild: {jsx:'automatic'}, server: {host:'127.0.0.1',port:5191,strictPort:true,fs:{allow:[new URL('..', import.meta.url).pathname]}} };
