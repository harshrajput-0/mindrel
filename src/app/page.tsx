"use client";

import { Button } from "@/components/ui/button"
import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

const page = () => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const trpc = useTRPC();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const invoke = useMutation(trpc.invoke.mutationOptions({}));

  return (
    <div>
      <Button onClick={() => invoke.mutate({ name: "Harsh form frontend", email: "harsh@frontend.com"})}>
        Invoke BG Job
        </Button>
    </div>
  )
}

export default page




// import { getQueryClient, trpc } from '@/trpc/server';
// import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
// import { Client } from './client';
// import { Suspense } from 'react';
// import { connection } from 'next/server';

// const page = async() => {
// // Disable static prerendering because React Query prefetching uses
// // non-deterministic timestamps that Cache Components disallow.
//     await connection();


//     const queryClient = getQueryClient();
//     void queryClient.prefetchQuery(trpc.create.queryOptions({ text: "Try Prefecting" }));

//   return (
//     <HydrationBoundary state={dehydrate(queryClient)}>
//         <Suspense fallback={<p>Loading...</p>}>
//             <Client />
//         </Suspense>
//     </HydrationBoundary>
//   )
// }

// export default page




















// // import { caller } from "@/trpc/server";

// // const page = async () => {
// //     const data = await caller.create({ text: "Alin from server"})
// //   return (
// //     <div>
// //         {JSON.stringify(data)}
// //     </div>
// //   )
// // }

// // export default page















// // "use client"
// // import { useTRPC } from '@/trpc/client'
// // import { useQuery } from '@tanstack/react-query';
// // import { json } from 'zod';
// // // import React from 'react'

// // const page = () => {

// //     // eslint-disable-next-line react-hooks/rules-of-hooks
// //     const trpc = useTRPC();
// //     // trpc.create.queryOptions({ text: "123"})
// //     // eslint-disable-next-line react-hooks/rules-of-hooks
// //     const {data} = useQuery(trpc.create.queryOptions({ text: "Harsh" }))

// //     // "localhost:3000/api/create"

// //   return (
    
// //     <h1>
// //         {JSON.stringify(data)}
// //     </h1>
// //   )
// // }

// // export default page