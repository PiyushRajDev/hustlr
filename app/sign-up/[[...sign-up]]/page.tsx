import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex items-center justify-center py-12">
      <SignUp
        appearance={{
          elements: {
            rootBox: "mx-auto shadow-2xl",
            card: "glass-card border-white/10 rounded-3xl",
          },
        }}
      />
    </div>
  );
}
