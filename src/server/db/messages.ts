import { ObjectId, type Collection } from "mongodb";
import { getMongoClient } from "@/server/db/mongodb";

// Contact form messages are saved in MongoDB so nothing is lost,
// and Rahad can read them in the admin dashboard inbox.

export type PortfolioMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  repliedAt?: string;
  lastReply?: string;
};

type MessageDocument = Omit<PortfolioMessage, "id"> & { _id: ObjectId };

const COLLECTION = "portfolio_messages";

async function getMessagesCollection(): Promise<Collection<MessageDocument> | null> {
  const client = getMongoClient();
  if (!client) return null;
  try {
    await client.connect();
    return client.db().collection<MessageDocument>(COLLECTION);
  } catch {
    return null;
  }
}

export async function saveMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const collection = await getMessagesCollection();
  if (!collection) return false;
  try {
    await collection.insertOne({
      ...input,
      _id: new ObjectId(),
      createdAt: new Date().toISOString(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function getMessages(): Promise<PortfolioMessage[]> {
  const collection = await getMessagesCollection();
  if (!collection) return [];
  try {
    const docs = await collection.find({}).sort({ createdAt: -1 }).limit(100).toArray();
    return docs.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }));
  } catch {
    return [];
  }
}

export async function deleteMessage(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const collection = await getMessagesCollection();
  if (!collection) return false;
  try {
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  } catch {
    return false;
  }
}

export async function getMessageById(
  id: string,
): Promise<PortfolioMessage | null> {
  if (!ObjectId.isValid(id)) return null;
  const collection = await getMessagesCollection();
  if (!collection) return null;
  try {
    const doc = await collection.findOne({ _id: new ObjectId(id) });
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return { id: _id.toString(), ...rest };
  } catch {
    return null;
  }
}

export async function markReplied(
  id: string,
  replyText: string,
): Promise<void> {
  if (!ObjectId.isValid(id)) return;
  const collection = await getMessagesCollection();
  if (!collection) return;
  try {
    await collection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          repliedAt: new Date().toISOString(),
          lastReply: replyText,
        },
      },
    );
  } catch {
    // Reply email already sent; failing to record it is not fatal.
  }
}

// Mail Rahad sends himself from the Mailbox "Sent" box is saved as a
// replied message, so it shows in the Replied box.
export async function saveSentMessage(input: {
  to: string;
  subject: string;
  message: string;
}): Promise<PortfolioMessage | null> {
  const collection = await getMessagesCollection();
  if (!collection) return null;
  const now = new Date().toISOString();
  const doc: MessageDocument = {
    _id: new ObjectId(),
    name: input.to,
    email: input.to,
    subject: input.subject,
    message: "",
    createdAt: now,
    repliedAt: now,
    lastReply: input.message,
  };
  try {
    await collection.insertOne(doc);
    const { _id, ...rest } = doc;
    return { id: _id.toString(), ...rest };
  } catch {
    return null;
  }
}
