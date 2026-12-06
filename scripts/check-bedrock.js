'use strict';
// Run after install on the target host. Uses the real installed serializer,
// not a mocked client. No connection, account credentials or server required.
const assert=require('node:assert/strict'),path=require('node:path');
const B=require('../src/bedrock');
try{
 B.load();
 const root=path.resolve(__dirname,'../.runtime/bedrock/node_modules/bedrock-protocol');
 const {createSerializer}=require(path.join(root,'src/transforms/serializer'));
 const backend=B.backend();
 if(backend==='raknet-native')require(path.resolve(root,'../raknet-native'));
 const rak=require(path.join(root,'src/rak'))(backend);
 assert.equal(typeof rak.RakClient,'function');
 for(const version of B.SUPPORTED){const codec=createSerializer(version);for(const [name,params] of [B.chatPacket('/home test',{username:'Test Player',profile:{xuid:'123'}}),B.chatPacket('hello',{username:'Test Player',profile:{xuid:'123'}}),['request_chunk_radius',B.radiusPacket(12)]]){const bytes=codec.createPacketBuffer({name,params});assert.ok(Buffer.isBuffer(bytes)&&bytes.length>0,version+' '+name);}
 console.log(version+': command, chat and radius encoded.');}
 console.log('Bedrock module, '+backend+' and packet encoders passed. Live login and UDP session still require a permitted test server.');
}catch(e){console.error('Bedrock runtime check failed:',e.message);process.exitCode=1;}
