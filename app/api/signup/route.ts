import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.json()

    // Here you would typically:
    // 1. Validate the form data
    // 2. Save to database
    // 3. Send confirmation email

    // For now, we'll simulate sending an email notification
    const emailData = {
      to: "andilemakhosisurge@outlook.com",
      subject: "New Business Registration - Truch Affiliate",
      html: `
    <h2>New Business Registration</h2>
    <p>A new business has registered on the Truch Affiliate platform:</p>
    
    <h3>Personal Information:</h3>
    <ul>
      <li><strong>Name:</strong> ${formData.firstName} ${formData.lastName}</li>
      <li><strong>Email:</strong> ${formData.email}</li>
      <li><strong>Phone:</strong> ${formData.phone}</li>
    </ul>
    
    <h3>Business Information:</h3>
    <ul>
      <li><strong>Business Name:</strong> ${formData.businessName}</li>
      <li><strong>Business Type:</strong> ${formData.businessType}</li>
      <li><strong>Category:</strong> ${formData.businessCategory}</li>
      <li><strong>Description:</strong> ${formData.businessDescription}</li>
      <li><strong>Website:</strong> ${formData.website || "Not provided"}</li>
    </ul>
    
    <h3>Uploaded Files:</h3>
    <ul>
      <li><strong>Business Logo:</strong> ${formData.uploadedFiles?.businessLogo ? `<a href="${formData.uploadedFiles.businessLogo}">View Logo</a>` : "Not provided"}</li>
      <li><strong>Business Documents:</strong> ${formData.uploadedFiles?.businessDocuments?.length > 0 ? formData.uploadedFiles.businessDocuments.map((url: string, index: number) => `<a href="${url}">Document ${index + 1}</a>`).join(", ") : "Not provided"}</li>
    </ul>
    
    <h3>Location:</h3>
    <ul>
      <li><strong>Province:</strong> ${formData.province}</li>
      <li><strong>City:</strong> ${formData.city}</li>
      <li><strong>Address:</strong> ${formData.address || "Not provided"}</li>
    </ul>
    
    <h3>Partnership Preferences:</h3>
    <ul>
      <li><strong>Looking for:</strong> ${formData.lookingFor.join(", ")}</li>
      <li><strong>Goals:</strong> ${formData.partnershipGoals}</li>
    </ul>
    
    <h3>Selected Plan:</h3>
    <p><strong>${formData.selectedPlan}</strong></p>
    
    <p>Please review and approve this registration in the admin dashboard.</p>
  `,
    }

    // In a real application, you would use a service like Resend, SendGrid, or similar
    console.log("Email would be sent to:", emailData.to)
    console.log("Email content:", emailData)

    // Simulate successful response
    return NextResponse.json({
      success: true,
      message: "Registration submitted successfully",
    })
  } catch (error) {
    console.error("Error processing signup:", error)
    return NextResponse.json({ success: false, message: "Failed to process registration" }, { status: 500 })
  }
}
