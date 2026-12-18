import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra sự cố ngoài ý muốn.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f7f4ee] dark:bg-[#121a1d] px-6 py-12 text-[#1c2621] dark:text-[#eef1ed]">
          <div className="max-w-lg w-full border border-[#d9d2c5] dark:border-[#2a383e] bg-white dark:bg-[#182328] rounded-xl p-8 space-y-4">
            <p className="text-xs tracking-wider text-[#627067] dark:text-[#98a8a0]">
              Vườn Trẻ AIP · Khôi phục phiên tham quan
            </p>
            <h2 className="text-2xl font-serif font-semibold">
              Khu vườn đang tạm nghỉ một chút
            </h2>
            <p className="text-sm leading-relaxed text-[#4b5a51] dark:text-[#b7c4bd]">
              Một thành phần trên trang vừa gặp lỗi kết nối hoặc dữ liệu. Bạn có thể nhấn nút bên dưới để tiếp tục tham quan bình thường.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-[#1f4e3d] text-white hover:bg-[#183e30] transition-colors cursor-pointer"
              >
                Tải lại không gian tham quan
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
