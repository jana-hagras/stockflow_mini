import notFoundImg from "../assets/notFound.jpeg";

function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <img
        src={notFoundImg}
        alt="Page not found"
        className="mb-4 w-full max-w-sm object-contain"
      />
      <h1 className="text-2xl font-bold">Page Not Found</h1>
    </div>
  );
}

export default NotFoundPage;