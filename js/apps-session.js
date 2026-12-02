// A normal-mode CPS session expires after 2 seconds of inactivity. Never hold
// one open while a person reviews a plan or confirms a write.
export async function withAppSession(Link,port,action){
 const link=new Link(port);let handshaken=false;
 try{await link.open();await link.handshake();handshaken=true;return await action(link);}
 finally{try{if(handshaken)await link.end();}finally{await link.close();}}
}
