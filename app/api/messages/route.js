import { NextResponse } from "next/server";
import Message from "@/models/Message";
import { connectDb } from "@/lib/mongodb"

// GET
export async function GET() {
    try {
        console.log("GET: Attempting to connect to DB...");
        await connectDb();
        console.log("GET: Connected! Fetching messages...");
        
        const message = await Message.find().sort({ createdAt: 1 }).limit(20);
        console.log("GET: Found", message.length, "messages");
        
        return NextResponse.json({ ok: true, message }, { status: 200 })
    } catch (err) {
        console.error("GET Error:", err.message);
        return NextResponse.json({ 
            ok: false, 
            message: "Error fetching messages", 
            error: err.message 
        }, { status: 500 })
    }
}

// POST
export async function POST(request) {
    try {
        console.log("POST: Attempting to connect to DB...");
        await connectDb();
        console.log("POST: Connected! Processing request...");
        
        const body = await request.json();
        console.log("POST: Request body:", body);

        if (!body?.text || typeof body.text !== 'string') {
            return NextResponse.json({ 
                ok: false, 
                error: "Invalid request body" 
            }, { status: 400 });
        }

        const newMsg = new Message({ text: body.text });
        console.log("POST: Saving message:", newMsg);
        
        await newMsg.save();
        console.log("POST: Message saved successfully!");
        
        return NextResponse.json({ ok: true, message: newMsg }, { status: 201 });
    } catch (err) {
        console.error("POST Error:", err.message);
        console.error("Full error:", err);
        return NextResponse.json({ 
            ok: false, 
            error: "Error saving message: " + err.message 
        }, { status: 500 });
    }
}