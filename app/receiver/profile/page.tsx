import { ProfileForm } from "@/components/profile-form"

export default function ReceiverProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-heading">Account Profile</h1>
        <p className="text-muted-foreground">Manage your personal information and location settings.</p>
      </div>
      <ProfileForm />
    </div>
  )
}
