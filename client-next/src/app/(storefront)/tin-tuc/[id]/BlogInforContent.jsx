"use client";
import React, { memo } from "react";
import { useParams } from "next/navigation";
import { getBlog } from "../../../../api/blog";
import { useQuery } from "@tanstack/react-query";

function BlogInforContent({ id: initialId, initialBlog }) {
  const params = useParams();
  const id = params?.id || initialId;

  const fetchlog = async () => {
    try {
      const res = await getBlog(id);
      if (res.success) {
        return res?.blog;
      }
    } catch (e) {}
  };

  const { data: dataBlog } = useQuery({
    queryKey: [`blog/${id}`],
    queryFn: fetchlog,
    initialData: initialBlog,
    retry: 1,
    retryDelay: 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    cacheTime: 50000,
    staleTime: 1000 * 600,
  });

  return (
    <div className="blogInfor">
      <div className="content">
        <div className="blogInfor--box">
          <h2>{dataBlog?.title}</h2>
          <div
            className="blogInfor--box--content"
            dangerouslySetInnerHTML={{ __html: dataBlog?.content }}
          ></div>
        </div>
      </div>
    </div>
  );
}

export default memo(BlogInforContent);
