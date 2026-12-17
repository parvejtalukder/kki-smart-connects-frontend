import AllowUserOnly from "@/lib/protection/AllowUserOnly";
import ApplicationGate from "./ApplicationGate";

export const metadata = {
   title: 'Authorship application | KKI Smart Connects',
}

const page = () => {
    return (
        <AllowUserOnly>
            <ApplicationGate></ApplicationGate>
        </AllowUserOnly>
    )
}

export default page;