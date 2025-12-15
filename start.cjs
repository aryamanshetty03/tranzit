// Force CommonJS execution for the server
process.env.TS_NODE_COMPILER_OPTIONS = '{"module":"commonjs"}';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: {
        module: 'commonjs',
        esModuleInterop: true
    }
});

require('./src/server.ts');
