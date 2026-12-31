import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-16">
      <div className="panel clip corner p-8">
        <h1 className="text-[32px] font-black">页面不存在</h1>
        <p className="muted mt-3">请返回首页继续查看改枪码。</p>
        <Link href="/" className="btn-copy clip-btn mt-6 inline-flex">
          回到首页
        </Link>
      </div>
    </div>
  );
}
