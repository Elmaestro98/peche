import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const apiRequest = async (
  method: string,
  url: string,
  body?: unknown
): Promise<Response> => {
  const response = await fetch(`http://localhost:5000${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });
  return response;
};

export const getQueryFn = ({ on401 }: { on401: "returnNull" | "throw" }) => {
  return async () => {
    const res = await apiRequest("GET", "/api/user");
    if (res.status === 401) {
      if (on401 === "returnNull") return null;
      throw new Error("Unauthorized");
    }
    if (!res.ok) {
      throw new Error("Failed to fetch user");
    }
    return res.json();
  };
};
