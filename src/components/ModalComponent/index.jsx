// src/components/ModalComponent/index.jsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Paper,
} from '../../shims/mui/material.jsx';
import { X as CloseIcon } from 'lucide-react';

function ModalComponent({
  open,
  onClose,
  title,
  children,
  maxWidth = 'lg',           // 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false
  fullWidth = true,
  scroll = 'paper',          // 'paper' or 'body'
  hideCloseButton = false,
  disableEscapeKeyDown = false,
  PaperProps = {},
  titleProps = {},
  contentProps = {},
  ...rest
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      scroll={scroll}
      disableEscapeKeyDown={disableEscapeKeyDown}
      PaperProps={{
        component: Paper,
        sx: {
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 25px 60px -12px rgba(15, 23, 42, 0.25)',
          overflow: 'visible',
          maxHeight: '94vh',
          ...PaperProps.sx,
        },
        ...PaperProps,
      }}
      {...rest}
    >
      {/* Luxury Modal Header */}
      {title && (
        <DialogTitle
          sx={{
            m: 0,
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #e2e8f0',
            bgcolor: '#ffffff',
            borderTopLeftRadius: '16px',
            borderTopRightRadius: '16px',
            ...titleProps.sx,
          }}
          {...titleProps}
        >
          <Typography
            variant="h6"
            component="div"
            sx={{
              fontWeight: 800,
              fontSize: '1.1rem',
              color: '#0f172a',
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </Typography>

          {!hideCloseButton && (
            <IconButton
              aria-label="close"
              onClick={onClose}
              size="small"
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                bgcolor: '#f1f5f9',
                color: '#64748b',
                transition: 'all 0.15s ease',
                '&:hover': {
                  bgcolor: '#e2e8f0',
                  color: '#0f172a',
                },
              }}
            >
              <CloseIcon size={16} />
            </IconButton>
          )}
        </DialogTitle>
      )}

      {/* Modal Content */}
      <DialogContent
        dividers={false}
        sx={{
          p: { xs: 2.5, sm: 3 },
          overflowY: 'auto',
          maxHeight: 'calc(94vh - 80px)',
          bgcolor: '#fcfcfd',
          ...contentProps.sx,
        }}
        {...contentProps}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

export default ModalComponent;
