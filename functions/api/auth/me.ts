export async function onRequestGet({ data }: any) {
  return Response.json({ user: data.user });
}