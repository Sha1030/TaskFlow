export function Footer() {
  return (
    <footer className="border-t">
      <div className="container mx-auto py-6 px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} TaskFlow. All rights reserved.</p>
          <p className="mt-2 md:mt-0">
            Built with ❤️ using Next.js and Firebase.
          </p>
        </div>
      </div>
    </footer>
  );
}
