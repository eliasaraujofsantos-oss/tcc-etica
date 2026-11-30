import { db } from "./database/db.mjs";
import { get } from "firebase/database";

try {
    const dbRef = ref(db, "/ping");
    const before = Date.now();
    const snapshot = await get( dbRef);
    const after = Date.now();
    const ping = after - before;
    if (snapshot.exists())   console.log("Dado não existe");
    const data = snapshot.val();
    console.log("sucesso ao logar! na firebase ");
    console.log(`Data: ${data}, Ping: ${ping}ms`);
} catch (e) {
    console.error("error ao logar na firebase!");
}