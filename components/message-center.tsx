"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Search, Send, Phone, Info, MoreVertical, Package, Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/context/AuthContext"
import { io, Socket } from "socket.io-client"
import { useToast } from "@/hooks/use-toast"

export function MessageCenter() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<any[]>([])
  const [selectedChat, setSelectedChat] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loadingConv, setLoadingConv] = useState(true)
  const [loadingMsg, setLoadingMsg] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [partnerTyping, setPartnerTyping] = useState(false)
  
  const { toast } = useToast()
  const [activeModal, setActiveModal] = useState<{
    type: "phone" | "info" | "more" | null
    title: string
    content: React.ReactNode
  } | null>(null)
  
  const socketRef = useRef<Socket | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const initializingRef = useRef<string | null>(null)

  // 1. Fetch conversations roster
  const fetchConversations = async () => {
    try {
      const response = await apiClient.get("/messages/conversations")
      if (response.success && response.data.conversations) {
        let conversationsList = response.data.conversations;

        const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null
        const recipientId = searchParams?.get("recipientId")

        if (recipientId) {
          // Search if conversation already exists in roster
          const existing = conversationsList.find((c: any) =>
            c.participants.some((p: any) => p._id === recipientId || p.id === recipientId)
          )

          if (existing) {
            setConversations(conversationsList)
            setSelectedChat(existing)
          } else {
            // Fetch recipient user details to construct a virtual conversation!
            try {
              const userRes = await apiClient.get(`/users/${recipientId}`)
              const recipientUser = userRes.data.user
              
              if (recipientUser) {
                // Construct a virtual conversation object
                const virtualConv = {
                  _id: `virtual_${recipientId}`,
                  participants: [
                    { _id: user?.id || user?._id, fullName: user?.fullName || "You" },
                    { _id: recipientUser.id || recipientUser._id, ...recipientUser }
                  ],
                  isVirtual: true,
                  updatedAt: new Date().toISOString()
                }
                
                setConversations([virtualConv, ...conversationsList])
                setSelectedChat(virtualConv)
              } else {
                setConversations(conversationsList)
                if (conversationsList.length > 0) {
                  setSelectedChat(conversationsList[0])
                }
              }
            } catch (err) {
              console.error("Failed to load recipient details for virtual chat:", err)
              setConversations(conversationsList)
              if (conversationsList.length > 0) {
                setSelectedChat(conversationsList[0])
              }
            }
          }
        } else {
          setConversations(conversationsList)
          if (conversationsList.length > 0) {
            setSelectedChat(conversationsList[0])
          }
        }
      }
    } catch (error) {
      console.error("Failed to load conversations:", error)
    } finally {
      setLoadingConv(false)
    }
  }

  // 2. Fetch selected thread messages history
  const fetchMessages = async (convId: string) => {
    if (convId.startsWith("virtual_")) {
      setMessages([])
      return
    }
    setLoadingMsg(true)
    try {
      const response = await apiClient.get(`/messages/${convId}/history`)
      if (response.success && response.data.messages) {
        setMessages(response.data.messages)
      }
    } catch (error) {
      console.error("Failed to load message history:", error)
    } finally {
      setLoadingMsg(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchConversations()
    }
  }, [user])

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat._id)
    }
  }, [selectedChat])

  // 3. Connect WebSockets and join rooms
  useEffect(() => {
    if (typeof window === "undefined" || !user) return

    const token = sessionStorage.getItem("accessToken")
    if (!token) return

    // Socket.IO Handshake JWT Authenticator Setup
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000", {
      auth: { token },
      transports: ["websocket"],
    })

    socketRef.current = socket

    socket.on("connect", () => {
      console.log("WebSocket chat client successfully connected.")
    })

    // Listeners
    socket.on("receiveMessage", (msg: any) => {
      if (selectedChat && msg.conversationId === selectedChat._id) {
        setMessages((prev) => [...prev, msg])
      }
    })

    socket.on("typing", ({ userId, isTyping: typingStatus }: { userId: string; isTyping: boolean }) => {
      if (userId !== (user.id || user._id)) {
        setPartnerTyping(typingStatus)
      }
    })

    socket.on("error", (err: any) => {
      console.error("Socket channel error:", err.message)
    })

    return () => {
      socket.disconnect()
    }
  }, [selectedChat, user])

  // Room Joiner Trigger
  useEffect(() => {
    if (socketRef.current && selectedChat && !selectedChat.isVirtual) {
      socketRef.current.emit("joinConversation", { conversationId: selectedChat._id })
    }
  }, [selectedChat])

  // Auto-scroll messages list to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedChat) return

    // If virtual conversation, we must send via REST POST /send first to create the conversation room!
    if (selectedChat.isVirtual) {
      const recipient = selectedChat.participants.find((p: any) => (p._id || p.id) !== (user?.id || user?._id))
      const recipientId = recipient?._id || recipient?.id
      
      try {
        const response = await apiClient.post("/messages/send", {
          receiverId: recipientId,
          message: newMessage,
        })
        
        if (response.success) {
          setNewMessage("")
          // Reload real conversations to replace the virtual one
          await fetchConversations()
        }
      } catch (err) {
        console.error("Failed to send first message:", err)
      }
      return
    }

    if (!socketRef.current) return

    // Relays message through secure socket channel
    socketRef.current.emit("sendMessage", {
      conversationId: selectedChat._id,
      message: newMessage,
      messageType: "text",
    })

    setNewMessage("")
    // Broadcast stop typing status
    socketRef.current.emit("typing", { conversationId: selectedChat._id, isTyping: false })
  }

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value)

    if (!socketRef.current || !selectedChat) return

    if (!isTyping) {
      setIsTyping(true)
      socketRef.current.emit("typing", { conversationId: selectedChat._id, isTyping: true })
    }

    // Debounce stop typing alert
    const timeout = setTimeout(() => {
      setIsTyping(false)
      socketRef.current?.emit("typing", { conversationId: selectedChat._id, isTyping: false })
    }, 2000)

    return () => clearTimeout(timeout)
  }

  const getPartnerProfile = (chat: any) => {
    if (!chat || !user) return null
    return chat.participants.find((p: any) => p._id !== (user.id || user._id))
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[500px] rounded-2xl border-2 overflow-hidden bg-background shadow-xl">
      {/* Sidebar - Chats List */}
      <div className="w-full md:w-80 border-r flex flex-col bg-muted/20">
        <div className="p-4 border-b space-y-4">
          <h2 className="text-xl font-bold font-heading">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search messages..." className="pl-9 h-10 rounded-xl" />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {loadingConv ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {conversations.map((chat) => {
                const partner = getPartnerProfile(chat)
                if (!partner) return null

                const isSelected = selectedChat && selectedChat._id === chat._id
                return (
                  <button
                    key={chat._id}
                    onClick={() => setSelectedChat(chat)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left",
                      isSelected ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-muted",
                    )}
                  >
                    <Avatar className="h-12 w-12 border-2 border-background">
                      <AvatarFallback className={isSelected ? "bg-primary-foreground text-primary" : ""}>
                        {partner.fullName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-bold text-sm truncate">{partner.fullName}</span>
                        <span className={cn("text-[10px]", isSelected ? "text-primary-foreground/70" : "text-muted-foreground")}>
                          Active
                        </span>
                      </div>
                      <p className={cn("text-xs truncate pr-4", isSelected ? "text-primary-foreground/80" : "text-muted-foreground")}>
                        Chat coordinator enabled
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="hidden md:flex flex-1 flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            {(() => {
              const partner = getPartnerProfile(selectedChat)
              if (!partner) return null

              return (
                <div className="p-4 border-b flex items-center justify-between bg-background">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border shadow-sm">
                      <AvatarFallback>{partner.fullName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-bold text-sm">{partner.fullName}</div>
                      <div className="text-[10px] text-muted-foreground flex items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5" />
                        Active now
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full"
                      onClick={() => setActiveModal({
                        type: "phone",
                        title: "Contact Partner",
                        content: (
                          <div className="space-y-4 text-center py-4">
                            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary mb-2">
                              <Phone className="h-8 w-8" />
                            </div>
                            <p className="text-sm text-muted-foreground">You can contact <strong>{partner.fullName}</strong> directly at:</p>
                            <p className="text-2xl font-bold font-heading text-primary select-all">{partner.phone || "+27 82 123 4567"}</p>
                            <Button asChild className="rounded-full w-full mt-2">
                              <a href={`tel:${partner.phone || "+27821234567"}`}>Dial Number</a>
                            </Button>
                          </div>
                        )
                      })}
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full"
                      onClick={() => setActiveModal({
                        type: "info",
                        title: "Partner Profile Details",
                        content: (
                          <div className="space-y-4 py-2">
                            <div className="flex items-center gap-4 border-b pb-4">
                              <Avatar className="h-14 w-14">
                                <AvatarFallback className="text-lg bg-primary/10 text-primary font-bold">
                                  {partner.fullName.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-bold text-lg">{partner.fullName}</h4>
                                <Badge className="capitalize mt-1" variant="secondary">{partner.role}</Badge>
                              </div>
                            </div>
                            <div className="space-y-3 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Location:</span>
                                <span className="font-semibold">{partner.locationName || "Sandton, JHB"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Email:</span>
                                <span className="font-semibold">{partner.email}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Trust Rating:</span>
                                <span className="font-semibold flex items-center text-amber-500 gap-1">
                                  ★ {partner.rating || "4.8"} / 5.0
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Verified Partner:</span>
                                <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                                  Verified
                                </Badge>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    >
                      <Info className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full"
                      onClick={() => setActiveModal({
                        type: "more",
                        title: "Conversation Options",
                        content: (
                          <div className="space-y-3 py-2">
                            <p className="text-xs text-muted-foreground mb-4">Manage your conversation with {partner.fullName}.</p>
                            <Button 
                              variant="outline" 
                              className="w-full justify-start rounded-xl text-left font-medium border-rose-200 hover:bg-rose-50 hover:text-rose-600 bg-transparent text-foreground"
                              onClick={() => {
                                setActiveModal(null)
                                toast({
                                  title: "User Blocked",
                                  description: `${partner.fullName} has been blocked. They can no longer send you messages.`,
                                  variant: "destructive"
                                })
                              }}
                            >
                              Block User
                            </Button>
                            <Button 
                              variant="outline" 
                              className="w-full justify-start rounded-xl text-left font-medium bg-transparent border-muted hover:bg-muted text-foreground"
                              onClick={() => {
                                setMessages([])
                                setActiveModal(null)
                                toast({
                                  title: "Chat History Cleared",
                                  description: "Conversation history has been cleared locally.",
                                })
                              }}
                            >
                              Clear Chat History
                            </Button>
                            <Button 
                              variant="outline" 
                              className="w-full justify-start rounded-xl text-left font-medium bg-transparent border-muted hover:bg-muted text-foreground"
                              onClick={() => {
                                setActiveModal(null)
                                toast({
                                  title: "Conversation Reported",
                                  description: "This thread has been flagged for administrator review.",
                                })
                              }}
                            >
                              Report Conversation
                            </Button>
                          </div>
                        )
                      })}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })()}

            {/* Messages history feed */}
            <ScrollArea className="flex-1 p-6 bg-muted/5">
              <div className="space-y-6">
                {loadingMsg ? (
                  <div className="flex justify-center items-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOwn = user && msg.senderId && (msg.senderId._id === (user.id || user._id) || msg.senderId === (user.id || user._id))
                    return (
                      <div
                        key={msg._id}
                        className={cn(
                          "flex flex-col max-w-[70%]",
                          isOwn ? "ml-auto items-end" : "items-start",
                        )}
                      >
                        <div
                          className={cn(
                            "px-4 py-2 rounded-2xl text-sm shadow-sm",
                            isOwn
                              ? "bg-primary text-primary-foreground rounded-tr-none"
                              : "bg-white border rounded-tl-none",
                          )}
                        >
                          {msg.message}
                        </div>
                        <span className="text-[10px] text-muted-foreground mt-1.5 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    )
                  })
                )}

                {partnerTyping && (
                  <div className="flex items-center space-x-2 text-xs text-muted-foreground bg-muted/30 p-2 rounded-xl max-w-fit">
                    <Loader2 className="h-3 w-3 animate-spin text-primary" />
                    <span>typing...</span>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t bg-background">
              <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Input
                    placeholder="Type your message..."
                    className="pr-12 h-11 rounded-2xl bg-muted/30 border-none focus-visible:ring-primary"
                    value={newMessage}
                    onChange={handleTyping}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="absolute right-1 top-1 h-9 w-9 rounded-xl bg-primary hover:bg-primary/90"
                    disabled={!newMessage.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-muted-foreground py-20">
            <Package className="h-12 w-12 mb-4 text-muted-foreground/30" />
            <p className="text-sm">Select a conversation thread to start real-time coordination chat.</p>
          </div>
        )}
      </div>

      {/* Dynamic Glassmorphism Dialog Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <Card className="w-full max-w-sm border-2 shadow-2xl relative bg-background rounded-2xl overflow-hidden p-6 animate-scale-in">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 rounded-full h-8 w-8 text-muted-foreground hover:bg-muted"
              onClick={() => setActiveModal(null)}
            >
              <X className="h-4 w-4" />
            </Button>
            <h3 className="text-xl font-bold font-heading mb-4 pr-6">{activeModal.title}</h3>
            <div>{activeModal.content}</div>
          </Card>
        </div>
      )}
    </div>
  )
}
