import { headers } from "next/headers";
import { auth } from "../auth/auth";
import { redirect } from "next/navigation";

export const getSession = async () => {
    const session = await auth.api.getSession({
        headers: await headers(),
    });
    return session;
}

export const getToken = async () => {
    const session = await getSession();
    if (!session || !session?.session?.token) {
        redirect("/unauthorized");
    }
    return session.session.token;
}

export const authFetch = async(api: string)=>{
    const token = await getToken();
    const response = await fetch(api, {
        headers: {
            authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const requireRole = async (role: string) => {
    const session = await getSession();
    if (!session) {
        redirect("/sign-in");
    }
    if (session.user.accountType.toLowerCase() !== role.toLowerCase()) {
        redirect("/unauthorized");
    }
}