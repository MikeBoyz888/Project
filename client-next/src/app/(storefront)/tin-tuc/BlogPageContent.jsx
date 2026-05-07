"use client";
import React, { memo } from "react";
import "../../../componets/blog/BlogPage.scss";
import { getBlogs } from "../../../api/blog";
import moment from "moment";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import LoadingItem from "../../../componets/Loading/LoadingItem";

function BlogPageContent() {
  const router = useRouter();
  const navigate = (path) => router.push(path);

  const fetchData = async () => {
    try {
      const res = await getBlogs();
      if (res.success) {
        return res?.blog;
      }
    } catch (e) {
      console.log(e);
    }
  };
  const { isLoading, data: listData } = useQuery({
    queryKey: ["blog"],
    queryFn: fetchData,
    retry: 1,
    retryDelay: 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    cacheTime: 50000,
    staleTime: 1000 * 600,
  });

  return (
    <LoadingItem isLoading={isLoading}>
      <div className="blogPage">
        <div className="content">
          <div className="blogPage--new" key="blog-header">
            <h3>Mới nhất</h3>
          </div>
          {listData?.map((item, index) => {
            return (
              <div className="blogPage--box" onClick={() => navigate(`/tin-tuc/${item.slug || item._id}`)} key={item._id || item.slug || `blog-${index}`}>
                <div className="blogPage--box--left">
                  <img src={item?.avatar?.url} alt="" />
                </div>
                <div className="blogPage--box--right">
                  <p className="blogPage--box--right--title">{item?.title}</p>
                  <p className="blogPage--box--right--time">{moment(item?.updatedAt).fromNow()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </LoadingItem>
  );
}

export default memo(BlogPageContent);
