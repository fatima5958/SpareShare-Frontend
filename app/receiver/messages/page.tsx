import { MessageCenter } from "@/components/message-center"

export default function ReceiverMessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-heading">Messages</h1>
        <p className="text-muted-foreground">Communicate with contributors about claimed items.</p>
      </div>
      <MessageCenter />
    </div>
  )
}
