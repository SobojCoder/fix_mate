
    "use client";

    import { usePathname } from "next/navigation";
    import Navbar from "./navbar";

    export default function ConditionalNavbar() {
    const pathname = usePathname();

    const hideNavbar =
        pathname.startsWith("/dashboard") ||
        pathname === "/sign-in" ||
        pathname === "/sign-up";

    if (hideNavbar) {
        return null;
    }

    return <Navbar />;
    }
