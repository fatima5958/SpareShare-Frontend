import { MessageCenter } from "@/components/message-center"

export default function ContributorMessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-heading">Messages</h1>
        <p className="text-muted-foreground">Chat with receivers to coordinate donation pickups.</p>
      </div>
      <MessageCenter />
    </div>
  )
}
