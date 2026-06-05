import { ProfileForm } from "@/components/profile-form"

export default function ContributorProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-heading">Profile Settings</h1>
        <p className="text-muted-foreground">Manage your organization's identity and preferences.</p>
      </div>
      <ProfileForm />
    </div>
  )
}
